// ============================================================
// auth.validation.js
// express-validator rules — controller se pehle chalte hain
// Invalid request aane se pehle hi rok dete hain
// ============================================================

const { body } = require("express-validator");

// ─────────────────────────────────────────────
// sendOtp Validation
// POST /api/auth/send-otp
// ─────────────────────────────────────────────
const sendOtpValidation = [
  body("phone")
    .notEmpty()
    .withMessage("Phone number is required")
    .isMobilePhone("en-IN")
    .withMessage("Please enter a valid 10-digit Indian mobile number"),

  body("role")
    .notEmpty()
    .withMessage("Role is required")
    .isIn(["FARMER", "DELIVERY_BOY","BUYER","ADMIN"])
    // NOTE: BUYER schema mein nahi hai — FARMER aur DELIVERY_BOY hi valid hain
    // ADMIN alag se create hoga (seeding ya admin panel se) — public signup nahi
    .withMessage("Role is compulsory."),

  // Name optional hai sendOtp pe — verify ke baad bhi de sakte hain
  // Lekin agar diya toh string hona chahiye
  body("name")
    .optional({ nullable: true, checkFalsy: true })
    .isString()
    .withMessage("Name must be a string")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters"),
];

// ─────────────────────────────────────────────
// verifyOtp Validation
// POST /api/auth/verify-otp
// ─────────────────────────────────────────────
const verifyOtpValidation = [
  body("phone")
    .notEmpty()
    .withMessage("Phone number is required")
    .isMobilePhone("en-IN")
    .withMessage("Please enter a valid 10-digit Indian mobile number"),

  body("otp")
    .notEmpty()
    .withMessage("OTP is required")
    .isLength({ min: 4, max: 4 })
    // utils.js mein generateOtp() 4-digit banata hai — isliye min/max dono 4
    .withMessage("OTP must be exactly 4 digits")
    .isNumeric()
    .withMessage("OTP must contain numbers only"),

  body("role")
    .notEmpty()
    .withMessage("Role is required")
    .isIn(["FARMER", "DELIVERY_BOY"])
    .withMessage("Role must be FARMER or DELIVERY_BOY"),
];

// ─────────────────────────────────────────────
// refreshToken Validation
// POST /api/auth/refresh-token
// ─────────────────────────────────────────────
const refreshTokenValidation = [
  body("refreshToken")
    .notEmpty()
    .withMessage("Refresh token is required")
    .isString()
    .withMessage("Invalid refresh token format"),
];

// ─────────────────────────────────────────────
// logout Validation
// POST /api/auth/logout
// ─────────────────────────────────────────────
const logoutValidation = [
  body("refreshToken")
    .notEmpty()
    .withMessage("Refresh token is required to logout"),
];

module.exports = {
  sendOtpValidation,
  verifyOtpValidation,
  refreshTokenValidation,
  logoutValidation,
};