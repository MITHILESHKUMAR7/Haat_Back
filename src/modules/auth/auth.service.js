const prisma = require("../../config/prismaClient");
const authRepo = require("./auth.repository");
const { generateOtp, otpExpiryDate, signToken } = require("../../common/utils");
const logger = require("../../common/logger");
const config = require("../../config");


async function sendOtp({ phone, role, name }) {
  let user = await authRepo.findUserByPhone(phone);
  const otp = generateOtp();
  const otpExpiry = otpExpiryDate();
  if (user) {
    await authRepo.updateUserOtp(user.id, {
      otp,
      otpExpiry,
      name,
      altNumber: user.altNumber || user.phone
    });
  } else {
    user = await authRepo.createUser({
      phone,
      name,
      role,
      altNumber: phone
    });
    await authRepo.updateUserOtp(user.id, { 
      otp, 
      otpExpiry 
    });
  }
  logger.otp(phone, otp);
  const response = { phone };

  if (config.isDev){
    response.otp = otp;
  }
  return response;
}


async function verifyOtp({ phone, otp, role }) {
  const user = await authRepo.findUserByPhone(phone);
  if (!user)
    throw new Error("USER_NOT_FOUND");
  if (user.otp !== otp)
    throw new Error("INVALID_OTP");
  if (!user.otpExpiry || new Date() > new Date(user.otpExpiry))
    throw new Error("OTP_EXPIRED");

  let verifiedUser;

  try {
    await prisma.$transaction(async (tx) => {
      verifiedUser = await tx.user.update({
        where: { id: user.id },
        data: {
          isVerified: true,
          role
        }
      });

      if (role === "farmer") {
        await tx.farmer.upsert({
          where: { userId: user.id },
          update: {},
          create: { userId: user.id }
        });
      } else {
        await tx.buyer.upsert({
          where: { userId: user.id },
          update: {},
          create: { userId: user.id }
        });
      }
    });

  } catch (err) {
    logger.error("Transaction failed", err);
    throw new Error("TRANSACTION_FAILED");
  }

  const token = signToken({
    userId: verifiedUser.id,
    role
  });

  return {
    token,
    user: {
      id: verifiedUser.id,
      phone: verifiedUser.phone,
      name: verifiedUser.name,
      role
    }
  };
}

module.exports = { sendOtp, verifyOtp };