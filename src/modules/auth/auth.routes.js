// ============================================================
// auth.routes.js
// Sirf routes define hote hain yahan
// Middleware → Validation → Controller
// ============================================================

const { Router } = require("express");
const controller = require("./auth.controller");
const {
  sendOtpValidation,
  verifyOtpValidation,
  refreshTokenValidation,
  logoutValidation,
} = require("./auth.validation");
const { authenticateJWT } = require("../../common/middleware");

const router = Router();

// ─────────────────────────────────────────────
// Public Routes — koi bhi call kar sakta hai
// ─────────────────────────────────────────────

// OTP bhejo
// Body: { phone, role, name? }
router.post("/send-otp", sendOtpValidation, controller.sendOtp);

// OTP verify karo — login complete
// Body: { phone, otp, role }
// Returns: { accessToken, refreshToken, user }
router.post("/verify-otp", verifyOtpValidation, controller.verifyOtp);

// Naya access token lo (jab purana expire ho jaaye)
// Body: { refreshToken }
// Returns: { accessToken, refreshToken }
router.post("/refresh-token", refreshTokenValidation, controller.refreshToken);

// ─────────────────────────────────────────────
// Protected Routes — JWT chahiye
// ─────────────────────────────────────────────

// Is device se logout
// Body: { refreshToken }
router.post("/logout", logoutValidation, controller.logout);

// Saare devices se logout
// No body needed — req.user se userId milega
router.post("/logout-all", authenticateJWT, controller.logoutAll);

module.exports = router;