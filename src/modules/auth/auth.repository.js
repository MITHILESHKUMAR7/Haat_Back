// ============================================================
// auth.repository.js
// Sirf Prisma queries yahan likhte hain — koi logic nahi
// Service layer is file ko call karegi
// ============================================================

const prisma = require("../../config/prismaClient");

// ─────────────────────────────────────────────
// USER QUERIES
// ─────────────────────────────────────────────

/**
 * Phone number se user dhundo
 * Login + OTP verify dono mein kaam aata hai
 */
async function findUserByPhone(phone) {
  return prisma.user.findUnique({
    where: { phone },
  });
}

/**
 * ID se user dhundo
 * Token verify ke baad user detail lene ke liye
 */
async function findUserById(id) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      phone: true,
      name: true,
      role: true,
      isActive: true,
      isVerified: true,
      fcmToken: true,
      profileImage: true,
    },
  });
}

/**
 * Naya user create karo
 * Pehli baar OTP bhejte waqt user nahi milta toh yeh call hogi
 * NOTE: otp/otpExpiry yahan nahi — OtpLog mein alag store hoga
 */
async function createUser(data) {
  return prisma.user.create({
    data: {
      phone: data.phone,
      name: data.name || null,
      role: data.role, // FARMER | ADMIN | DELIVERY_BOY
    },
  });
}

/**
 * OTP verify hone ke baad user ko update karo
 * isVerified true karo, role set karo
 */
async function markUserVerified(userId, role) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      isVerified: true,
      role: role, // Schema ke Role enum se match karna chahiye
    },
  });
}

/**
 * User ka name/profile update (optional — profile screen pe)
 */
async function updateUserProfile(userId, data) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.fcmToken !== undefined && { fcmToken: data.fcmToken }),
      ...(data.profileImage !== undefined && { profileImage: data.profileImage }),
    },
  });
}

// ─────────────────────────────────────────────
// OTP LOG QUERIES
// OTP ab User model mein nahi, OtpLog table mein store hoga
// Isse rate limiting bhi milega — ek phone pe kitne OTP bheje
// ─────────────────────────────────────────────

/**
 * Naya OTP log entry banao
 * Har baar sendOtp call hoti hai tab yeh insert hoga
 */
async function createOtpLog(phone, otp, expiresAt) {
  return prisma.otpLog.create({
    data: {
      phone,
      otp,            // Plain text store karo (4-digit numeric — sensitive nahi)
      expiresAt,
      isUsed: false,
    },
  });
}

/**
 * Is phone ka latest UNUSED aur UNEXPIRED OTP lo
 * verifyOtp mein isko compare karenge
 */
async function getLatestValidOtp(phone) {
  return prisma.otpLog.findFirst({
    where: {
      phone,
      isUsed: false,
      expiresAt: {
        gt: new Date(), // Abhi waqt se zyada hona chahiye — expired nahi hona chahiye
      },
    },
    orderBy: {
      createdAt: "desc", // Latest OTP lo — agar multiple bheje hain
    },
  });
}

/**
 * OTP use hua — isUsed = true kar do
 * verifyOtp success ke baad call karo
 * Isse OTP dubara use nahi ho sakta
 */
async function markOtpUsed(otpLogId) {
  return prisma.otpLog.update({
    where: { id: otpLogId },
    data: { isUsed: true },
  });
}

/**
 * Rate limiting check — last 1 minute mein kitne OTP bheje is phone pe
 * Agar 3 se zyada hain toh block karo
 */
async function countRecentOtps(phone, withinMinutes = 1) {
  const since = new Date(Date.now() - withinMinutes * 60 * 1000);
  return prisma.otpLog.count({
    where: {
      phone,
      createdAt: {
        gt: since,
      },
    },
  });
}

// ─────────────────────────────────────────────
// REFRESH TOKEN QUERIES
// Multiple devices ke liye multiple refresh tokens
// ─────────────────────────────────────────────

/**
 * Naya refresh token save karo
 * verifyOtp success hone pe call hogi
 */
async function saveRefreshToken(userId, hashedToken, expiresAt, deviceId = null) {
  return prisma.refreshToken.create({
    data: {
      userId,
      token: hashedToken, // HASHED token store karo — plain text nahi
      expiresAt,
      deviceId,
    },
  });
}

/**
 * Hashed token se refresh token record dhundo
 * /refresh-token endpoint pe verify karne ke liye
 */
async function findRefreshToken(hashedToken) {
  return prisma.refreshToken.findUnique({
    where: { token: hashedToken },
    include: {
      user: {
        select: { id: true, role: true, isActive: true, phone: true },
      },
    },
  });
}

/**
 * Logout — is specific token ko delete karo
 * Sirf us device se logout hoga, baaki devices pe session rahega
 */
async function deleteRefreshToken(hashedToken) {
  return prisma.refreshToken.deleteMany({
    where: { token: hashedToken },
  });
}

/**
 * User ke SAARE refresh tokens delete karo
 * "Logout from all devices" ke liye
 */
async function deleteAllRefreshTokens(userId) {
  return prisma.refreshToken.deleteMany({
    where: { userId },
  });
}

/**
 * Expired refresh tokens cleanup — cron job se call karo daily
 */
async function deleteExpiredRefreshTokens() {
  return prisma.refreshToken.deleteMany({
    where: {
      expiresAt: { lt: new Date() },
    },
  });
}

module.exports = {
  // User
  findUserByPhone,
  findUserById,
  createUser,
  markUserVerified,
  updateUserProfile,
  // OTP
  createOtpLog,
  getLatestValidOtp,
  markOtpUsed,
  countRecentOtps,
  // Refresh Token
  saveRefreshToken,
  findRefreshToken,
  deleteRefreshToken,
  deleteAllRefreshTokens,
  deleteExpiredRefreshTokens,
};