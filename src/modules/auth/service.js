// src/modules/auth/service.js
// Business logic for OTP send and verify

const prisma = require('../../config/prismaClient');
const authRepo = require('./repository');
const farmerRepo = require('../farmer/repository');
const buyerRepo = require('../buyer/repository');
const { generateOtp, otpExpiryDate, signToken } = require('../../common/utils');
const logger = require('../../common/logger');
const config = require('../../config');

/**
 * Send OTP to a phone number
 * - Creates user if not exists
 * - Generates OTP and saves to DB
 * - Mock: logs OTP to console, returns in response if DEV
 *
 * @param {{ phone: string, role: string, name?: string }} params
 * @returns {{ phone: string, otp?: string }}
 */
async function sendOtp({ phone, role, name }) {
  // Find or create user
  let user = await authRepo.findUserByPhone(phone);

  const otp = generateOtp();
  const otpExpiry = otpExpiryDate();

  if (user) {
    // User already exists — update OTP (and name if provided)
    await authRepo.updateUserOtp(user.id, {
      otp,
      otpExpiry,
      firstName: name || undefined,
    });
  } else {
    // New user — create record with OTP
    user = await authRepo.createUser({ phone, firstName: name, role });
    await authRepo.updateUserOtp(user.id, { otp, otpExpiry });
  }

  // ─── MOCK SMS GATEWAY ───────────────────────────────────────────────────────
  // TODO: Replace the logger.otp() call below with a real SMS gateway call.
  // Example integrations:
  //   - Twilio: require('twilio')(SID, AUTH).messages.create({ to: phone, body: `OTP: ${otp}` })
  //   - MSG91 / Fast2SMS / 2Factor for Indian numbers
  // ────────────────────────────────────────────────────────────────────────────
  logger.otp(phone, otp);
  logger.info(`OTP generated for phone ${phone}`);

  // Only return OTP value in development so testers can verify without SMS
  const responseData = { phone };
  if (config.isDev) {
    responseData.otp = otp; // NEVER expose in production
  }

  return responseData;
}

/**
 * Verify OTP and issue JWT
 * Uses a Prisma interactive transaction so Farmer/Buyer creation is atomic
 *
 * @param {{ phone: string, otp: string, role: string }} params
 * @returns {{ token: string, user: object }}
 */
async function verifyOtp({ phone, otp, role }) {
  // Fetch user
  const user = await authRepo.findUserByPhone(phone);

  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  // Validate OTP
  if (!user.otp || user.otp !== otp) {
    throw new Error('INVALID_OTP');
  }

  // Validate expiry
  if (!user.otpExpiry || new Date() > new Date(user.otpExpiry)) {
    throw new Error('OTP_EXPIRED');
  }

  // ── Atomic transaction: mark user verified + create role record ────────────
  let verifiedUser;
  let roleRecord;

  try {
    await prisma.$transaction(async (tx) => {
      // 1. Mark user verified and clear OTP
      verifiedUser = await tx.user.update({
        where: { id: user.id },
        data: {
          otp: null,
          otpExpiry: null,
          isVerified: true,
          role, // update role in case user is logging in with new role
        },
      });

      // 2. Create or update Farmer / Buyer record
      if (role === 'farmer') {
        roleRecord = await tx.farmer.upsert({
          where: { userId: user.id },
          update: {}, // minimal update; full profile via /farmer/register
          create: { userId: user.id },
        });
      } else if (role === 'buyer') {
        roleRecord = await tx.buyer.upsert({
          where: { userId: user.id },
          update: {},
          create: { userId: user.id },
        });
      }
    });
  } catch (txErr) {
    logger.error('Transaction failed during OTP verify', txErr);
    throw new Error('TRANSACTION_FAILED');
  }

  // 3. Issue JWT
  const token = signToken({ userId: verifiedUser.id, role });

  logger.info(`User ${phone} verified successfully as ${role}`);

  return {
    token,
    user: {
      id: verifiedUser.id,
      phone: verifiedUser.phone,
      firstName: verifiedUser.firstName,
      role,
    },
  };
}

module.exports = { sendOtp, verifyOtp };
