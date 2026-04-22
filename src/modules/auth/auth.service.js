// ============================================================
// auth.service.js
// Saara business logic yahan hai
// Repository se data lena aur process karna — yahi kaam hai
// ============================================================

const crypto = require("crypto");
const prisma = require("../../config/prismaClient");
const authRepo = require("./auth.repository");
const { generateOtp, otpExpiryDate, signToken, signRefreshToken } = require("../../common/utils");
const logger = require("../../common/logger");
const config = require("../../config");

// ─────────────────────────────────────────────
// HELPER: Refresh token ko hash karo before DB mein store karna
// Plain text token sirf user ko dena hai — DB mein hashed rakho
// Isse DB leak hone pe bhi tokens safe rahenge
// ─────────────────────────────────────────────
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// ─────────────────────────────────────────────
// sendOtp
// Flow:
// 1. Rate limit check karo
// 2. User dhundo (ya banao naya)
// 3. OTP generate karo
// 4. OtpLog mein save karo
// 5. SMS bhejo (yahan sirf log kar rahe hain — Twilio/MSG91 baad mein integrate karo)
// ─────────────────────────────────────────────
async function sendOtp({ phone, role, name }) {
  // Step 1 — Rate limit: Last 1 minute mein 3 se zyada OTP nahi bhej sakte
  const recentCount = await authRepo.countRecentOtps(phone, 1);
  if (recentCount >= 3) {
    // Custom error — controller mein catch hoga
    const err = new Error("OTP_RATE_LIMIT");
    err.statusCode = 429; // Too Many Requests
    throw err;
  }

  // Step 2 — User dhundo
  let user = await authRepo.findUserByPhone(phone);

  // Naya user hai — pehli baar OTP maanga hai
  if (!user) {
    user = await authRepo.createUser({
      phone,
      name: name || null,
      role: role, 
    });
    logger.info(`New user created: ${phone}, role: ${role}`);
  }

  // Step 3 — OTP generate karo
  const otp = generateOtp();                  // 4-digit string — utils.js se
  const expiresAt = otpExpiryDate();          // Default: 10 minutes baad

  // Step 4 — OtpLog mein save karo
  // User model mein otp field nahi hai schema mein — OtpLog use karo
  await authRepo.createOtpLog(phone, otp, expiresAt);

  // Step 5 — SMS bhejo
  // TODO: Twilio ya MSG91 integrate karo production mein
  // await smsService.send(phone, `Your FarmerMarket OTP is: ${otp}. Valid for 10 minutes.`);
  logger.otp(phone, otp); // Dev mode mein console pe dikhega

  // Response: Phone hamesha return karo
  // OTP sirf development mein return karo — production mein mat bhejno
  const response = { phone };
  if (config.isDev) {
    response.otp = otp; // Frontend testing ke liye
  }

  return response;
}

// ─────────────────────────────────────────────
// verifyOtp
// Flow:
// 1. User dhundo
// 2. OtpLog se latest valid OTP lo
// 3. Match karo
// 4. Transaction: user verify karo + OTP mark karo
// 5. Access Token + Refresh Token dono banao
// ─────────────────────────────────────────────
async function verifyOtp({ phone, otp, role }) {
  // Step 1 — User dhundo
  const user = await authRepo.findUserByPhone(phone);
  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  // Step 2 — OtpLog se latest valid (unused + unexpired) OTP lo
  const otpRecord = await authRepo.getLatestValidOtp(phone);

  if (!otpRecord) {
    // OTP mila hi nahi — ya toh bheja nahi gaya, ya expire ho gaya
    throw new Error("OTP_EXPIRED");
  }

  // Step 3 — OTP match karo
  if (otpRecord.otp !== otp) {
    throw new Error("INVALID_OTP");
  }

  // Step 4 — DB Transaction:
  // a) User ko verified mark karo
  // b) OTP ko used mark karo
  // Dono ek saath hona chahiye — ek fail toh dono fail
  let verifiedUser;
  try {
    await prisma.$transaction(async (tx) => {
      // User verify + role update
      verifiedUser = await tx.user.update({
        where: { id: user.id },
        data: {
          isVerified: true,
          role: role,  // Schema ke Role enum: FARMER | ADMIN | DELIVERY_BOY
          // Name agar sendOtp pe diya tha toh woh already save hai
        },
      });

      // OTP use ho gaya — dubara use nahi hona chahiye
      await tx.otpLog.update({
        where: { id: otpRecord.id },
        data: { isUsed: true },
      });

      // NOTE: Pehle schema mein farmer/buyer upsert tha — woh remove kiya
      // Kyunki schema mein alag Farmer/Buyer model nahi hai
      // Sab User model mein hain, role field se differentiate hota hai
    });
  } catch (err) {
    logger.error("verifyOtp transaction failed", err);
    throw new Error("TRANSACTION_FAILED");
  }

  // Step 5 — Dono tokens banao
  // Access Token: short-lived (15 min) — har API request mein bhejoge
  const accessToken = signToken({
    userId: verifiedUser.id,
    role: verifiedUser.role,
  });

  // Refresh Token: long-lived (30 days) — sirf /refresh-token call mein bhejoge
  const refreshToken = signRefreshToken({
    userId: verifiedUser.id,
  });

  // Refresh token DB mein save karo (hashed)
  const hashedRefresh = hashToken(refreshToken);
  const refreshExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

  await authRepo.saveRefreshToken(
    verifiedUser.id,
    hashedRefresh,
    refreshExpiry
  );

  return {
    accessToken,
    refreshToken, // Plain text — client ko dena hai, DB mein hashed save hai
    user: {
      id: verifiedUser.id,
      phone: verifiedUser.phone,
      name: verifiedUser.name,
      role: verifiedUser.role,
      isVerified: verifiedUser.isVerified,
    },
  };
}

// ─────────────────────────────────────────────
// refreshToken
// Access token expire ho gaya — refresh token se naya lo
// Har bar naya access token milega, refresh token bhi rotate hoga
// ─────────────────────────────────────────────
async function refreshAccessToken(incomingRefreshToken) {
  if (!incomingRefreshToken) {
    throw new Error("REFRESH_TOKEN_MISSING");
  }

  // DB mein hashed token se dhundo
  const hashedToken = hashToken(incomingRefreshToken);
  const tokenRecord = await authRepo.findRefreshToken(hashedToken);

  if (!tokenRecord) {
    throw new Error("INVALID_REFRESH_TOKEN");
  }

  // Expire check
  if (new Date() > tokenRecord.expiresAt) {
    // Purana token delete karo bhi
    await authRepo.deleteRefreshToken(hashedToken);
    throw new Error("REFRESH_TOKEN_EXPIRED");
  }

  // User active hai ki nahi
  if (!tokenRecord.user.isActive) {
    throw new Error("USER_INACTIVE");
  }

  // Token Rotation: Purana delete karo, naya banao
  // Isse agar koi refresh token chura bhi le toh ek baar use ke baad invalid ho jaayega
  await authRepo.deleteRefreshToken(hashedToken);

  const newAccessToken = signToken({
    userId: tokenRecord.user.id,
    role: tokenRecord.user.role,
  });

  const newRefreshToken = signRefreshToken({
    userId: tokenRecord.user.id,
  });

  const newHashedRefresh = hashToken(newRefreshToken);
  const newRefreshExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  await authRepo.saveRefreshToken(
    tokenRecord.user.id,
    newHashedRefresh,
    newRefreshExpiry,
    tokenRecord.deviceId
  );

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
}

// ─────────────────────────────────────────────
// logout
// Is device ka refresh token delete karo
// ─────────────────────────────────────────────
async function logout(incomingRefreshToken) {
  if (!incomingRefreshToken) return; // Token nahi hai toh kuch nahi karna

  const hashedToken = hashToken(incomingRefreshToken);
  await authRepo.deleteRefreshToken(hashedToken);

  return { success: true };
}

/**
 * Logout from all devices
 * User ke saare refresh tokens delete karo
 */
async function logoutAllDevices(userId) {
  await authRepo.deleteAllRefreshTokens(userId);
  return { success: true };
}

module.exports = {
  sendOtp,
  verifyOtp,
  refreshAccessToken,
  logout,
  logoutAllDevices,
};