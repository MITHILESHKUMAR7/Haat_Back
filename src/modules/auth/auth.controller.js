// ============================================================
// auth.controller.js
// Request lo → Validate karo → Service call karo → Response do
// Yahan koi business logic nahi — sirf request/response handle
// ============================================================

const { validationResult } = require("express-validator");
const authService = require("./auth.service");
const {
  OK,
  BAD_REQUEST,
  NOT_FOUND,
  SERVER_ERROR,
  UNAUTHORIZED,
} = require("../../utils/httpsResponse");
const logger = require("../../common/logger");

// ─────────────────────────────────────────────
// HELPER: express-validator errors check karo
// Har controller mein repeat nahi karna — ek baar likho
// ─────────────────────────────────────────────
function getValidationErrors(req) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return null;
  return errors.array().map((e) => ({
    field: e.path,
    message: e.msg,
  }));
}

// ─────────────────────────────────────────────
// POST /api/auth/send-otp
// Body: { phone, role, name }
// ─────────────────────────────────────────────
async function sendOtp(req, res) {
  // Validation check
  const validationErrors = getValidationErrors(req);
  if (validationErrors) {
    return BAD_REQUEST(res, "Validation failed", validationErrors);
  }

  const { phone, role, name } = req.body;

  try {
    const data = await authService.sendOtp({ phone, role, name });
    return OK(res, data, "OTP sent successfully");
  } catch (err) {
    logger.error("sendOtp controller error", err);

    // Rate limit hit — too many OTP requests
    if (err.message === "OTP_RATE_LIMIT") {
      return BAD_REQUEST(
        res,
        "Too many OTP requests. Please wait 1 minute before trying again."
      );
    }

    return SERVER_ERROR(res, "Failed to send OTP");
  }
}

// ─────────────────────────────────────────────
// POST /api/auth/verify-otp
// Body: { phone, otp, role }
// Returns: { accessToken, refreshToken, user }
// ─────────────────────────────────────────────
async function verifyOtp(req, res) {
  const validationErrors = getValidationErrors(req);
  if (validationErrors) {
    return BAD_REQUEST(res, "Validation failed", validationErrors);
  }

  const { phone, otp, role } = req.body;

  try {
    const data = await authService.verifyOtp({ phone, otp, role });
    return OK(res, data, "Logged in successfully");
  } catch (err) {
    logger.error("verifyOtp controller error", err);

    // Specific errors — service se aate hain
    if (err.message === "USER_NOT_FOUND")
      return NOT_FOUND(res, "User not found. Please send OTP first.");
    if (err.message === "INVALID_OTP")
      return BAD_REQUEST(res, "Invalid OTP. Please check and try again.");
    if (err.message === "OTP_EXPIRED")
      return BAD_REQUEST(res, "OTP has expired. Please request a new one.");
    if (err.message === "TRANSACTION_FAILED")
      return SERVER_ERROR(res, "Verification failed. Please try again.");

    return SERVER_ERROR(res, "Something went wrong");
  }
}

// ─────────────────────────────────────────────
// POST /api/auth/refresh-token
// Body: { refreshToken }  ← client bhejta hai
// Returns: { accessToken, refreshToken } — naya pair milega
// ─────────────────────────────────────────────
async function refreshToken(req, res) {
  // Refresh token body se lo
  // (Header se bhi lo sakte ho — dono valid approach hain)
  const { refreshToken: incomingToken } = req.body;

  if (!incomingToken) {
    return BAD_REQUEST(res, "Refresh token is required");
  }

  try {
    const data = await authService.refreshAccessToken(incomingToken);
    return OK(res, data, "Token refreshed successfully");
  } catch (err) {
    logger.warn("refreshToken controller error", err.message);

    if (err.message === "INVALID_REFRESH_TOKEN")
      return UNAUTHORIZED(res, "Invalid refresh token. Please login again.");
    if (err.message === "REFRESH_TOKEN_EXPIRED")
      return UNAUTHORIZED(res, "Session expired. Please login again.");
    if (err.message === "USER_INACTIVE")
      return UNAUTHORIZED(res, "Your account has been deactivated.");

    return SERVER_ERROR(res, "Failed to refresh token");
  }
}

// ─────────────────────────────────────────────
// POST /api/auth/logout
// Body: { refreshToken }
// Is device se logout — sirf is device ka token delete hoga
// ─────────────────────────────────────────────
async function logout(req, res) {
  const { refreshToken: incomingToken } = req.body;

  try {
    await authService.logout(incomingToken);
    return OK(res, null, "Logged out successfully");
  } catch (err) {
    logger.error("logout controller error", err);
    return SERVER_ERROR(res, "Logout failed");
  }
}

// ─────────────────────────────────────────────
// POST /api/auth/logout-all
// Saare devices se logout — JWT auth chahiye
// req.user middleware se aayega (authenticateJWT)
// ─────────────────────────────────────────────
async function logoutAll(req, res) {
  try {
    await authService.logoutAllDevices(req.user.userId);
    return OK(res, null, "Logged out from all devices");
  } catch (err) {
    logger.error("logoutAll controller error", err);
    return SERVER_ERROR(res, "Logout failed");
  }
}

module.exports = {
  sendOtp,
  verifyOtp,
  refreshToken,
  logout,
  logoutAll,
};