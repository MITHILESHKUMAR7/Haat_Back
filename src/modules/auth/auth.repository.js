const prisma = require("../../config/prismaClient");

async function findUserByPhone(phone) {
  return prisma.user.findUnique({
    where: { phone }
  });
}

async function createUser(data) {
  return prisma.user.create({
    data: {
      phone: data.phone,
      name: data.name || null,
      role: data.role,
      // altNumber: data.altNumber || data.phone
    }
  });
}

async function updateUserOtp(userId, data) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      otp: data.otp,
      otpExpiry: data.otpExpiry,
      ...(data.name ? { name: data.name } : {}),
      ...(data.altNumber ? { altNumber: data.altNumber } : {})
    }
  });
}

module.exports = {
  findUserByPhone,
  createUser,
  updateUserOtp
};