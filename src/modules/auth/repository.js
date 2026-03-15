// src/modules/auth/repository.js
// All DB operations related to auth (User model)

const prisma = require('../../config/prismaClient');

/**
 * Find a user by phone number
 * @param {string} phone
 */
async function findUserByPhone(phone) {
  return prisma.user.findUnique({ where: { phone } });
}

/**
 * Create a new user with phone and optional firstName
 * @param {{ phone: string, firstName?: string, role: string }} data
 */
async function createUser(data) {
  return prisma.user.create({
    data: {
      phone: data.phone,
      firstName: data.firstName || null,
      role: data.role,
    },
  });
}

/**
 * Update user's OTP and expiry
 * @param {number} userId
 * @param {{ otp: string, otpExpiry: Date, firstName?: string }} data
 */
async function updateUserOtp(userId, data) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      otp: data.otp,
      otpExpiry: data.otpExpiry,
      // Update firstName only if provided
      ...(data.firstName ? { firstName: data.firstName } : {}),
    },
  });
}

/**
 * Clear OTP and mark user as verified
 * @param {number} userId
 */
async function clearOtpAndVerify(userId) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      otp: null,
      otpExpiry: null,
      isVerified: true,
    },
  });
}

/**
 * Upsert user — create if not exists, update if exists
 * @param {{ phone: string, firstName?: string, role: string }} data
 */
async function upsertUser(data) {
  return prisma.user.upsert({
    where: { phone: data.phone },
    update: {
      ...(data.firstName ? { firstName: data.firstName } : {}),
      role: data.role,
    },
    create: {
      phone: data.phone,
      firstName: data.firstName || null,
      role: data.role,
    },
  });
}

module.exports = {
  findUserByPhone,
  createUser,
  updateUserOtp,
  clearOtpAndVerify,
  upsertUser,
};
