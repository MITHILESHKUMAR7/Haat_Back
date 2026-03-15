const { validationResult } = require("express-validator");
const authService = require("./auth.service");
const { OK, BAD_REQUEST, NOT_FOUND, SERVER_ERROR } = require("../../utils/httpsResponse");
const logger = require("../../common/logger");


async function sendOtp(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return BAD_REQUEST(
      res,
      "Validation failed",
      errors.array().map(e => ({
        field: e.path,
        message: e.msg
      }))
    );
  }

  const { phone, role, name } = req.body;

  try {
    const data = await authService.sendOtp({ phone, role, name });
    return OK(res, data, "OTP sent successfully");
  } catch (err) {
    logger.error("sendOtp controller error", err);
    return SERVER_ERROR(res, "Failed to send OTP");
  }
}


async function verifyOtp(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return BAD_REQUEST(
      res,
      "Validation failed",
      errors.array().map(e => ({
        field: e.path,
        message: e.msg
      }))
    );
  }

  const { phone, otp, role } = req.body;

  try {
    const data = await authService.verifyOtp({ phone, otp, role });
    return OK(res, data, "Logged in successfully");
  } catch (err) {
    logger.error("verifyOtp controller error", err);
    if (err.message === "USER_NOT_FOUND")
      return NOT_FOUND(res, "User not found");
    if (err.message === "INVALID_OTP")
      return BAD_REQUEST(res, "Invalid OTP");
    if (err.message === "OTP_EXPIRED")
      return BAD_REQUEST(res, "OTP expired");
    if (err.message === "TRANSACTION_FAILED")
      return SERVER_ERROR(res, "Verification failed");
    return SERVER_ERROR(res, "Something went wrong");
  }
}

module.exports = { sendOtp, verifyOtp };
