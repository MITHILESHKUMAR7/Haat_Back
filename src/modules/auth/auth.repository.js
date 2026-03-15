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
      role: data.role
    }
  });
}

async function updateUserOtp(userId, data) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      otp: data.otp,
      otpExpiry: data.otpExpiry,
      ...(data.firstName ? { firstName: data.firstName } : {})
    }
  });
}

module.exports = {
  findUserByPhone,
  createUser,
  updateUserOtp
};