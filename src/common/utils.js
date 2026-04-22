// ============================================================
// common/utils.js
// Reusable helper functions — poore project mein use honge
// ============================================================

const jwt = require("jsonwebtoken");
const config = require("../config");

// ─────────────────────────────────────────────
// OTP Utilities
// ─────────────────────────────────────────────

/**
 * 4-digit random OTP string generate karo
 * String return karta hai — comparison string se hogi
 * @returns {string} e.g. "4729"
 */
function generateOtp() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

/**
 * OTP expiry Date object return karo
 * Default: 10 minutes baad expire hogi
 * config.otpExpiryMinutes se override kar sakte ho
 * @param {number} minutes
 * @returns {Date}
 */
function otpExpiryDate(minutes = config.otpExpiryMinutes || 10) {
  return new Date(Date.now() + minutes * 60 * 1000);
}

// ─────────────────────────────────────────────
// JWT Utilities
// Access Token: short-lived (15 min default)
// Refresh Token: long-lived (30 days default)
// Dono alag secret use karte hain — zyada secure
// ─────────────────────────────────────────────

/**
 * Access Token sign karo
 * Payload mein userId aur role hoga
 * @param {{ userId: string, role: string }} payload
 * @returns {string} signed JWT
 */
function signToken(payload) {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn || "15m",
  });
}

/**
 * Refresh Token sign karo
 * Payload mein sirf userId — role nahi (rotate hota hai)
 * Alag secret use karo — access token ka secret nahi
 * @param {{ userId: string }} payload
 * @returns {string} signed refresh JWT
 */
function signRefreshToken(payload) {
  return jwt.sign(payload, config.jwtRefreshSecret, {
    expiresIn: config.jwtRefreshExpiresIn || "30d",
  });
}

/**
 * Access Token verify karo
 * Galat ya expired hone pe exception throw karega
 * @param {string} token
 * @returns {object} decoded payload { userId, role, iat, exp }
 */
function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret);
}

/**
 * Refresh Token verify karo
 * Alag secret use hoga — access token wala nahi
 * @param {string} token
 * @returns {object} decoded payload { userId, iat, exp }
 */
function verifyRefreshToken(token) {
  return jwt.verify(token, config.jwtRefreshSecret);
}

// ─────────────────────────────────────────────
// Order Number Generator
// FM-2024-00001 format — admin panel mein readable
// ─────────────────────────────────────────────

/**
 * Human-readable order number generate karo
 * @returns {string} e.g. "FM-2025-08472"
 */
function generateOrderNumber() {
  const year = new Date().getFullYear();
  const random = Math.floor(10000 + Math.random() * 90000); // 5-digit
  return `FM-${year}-${random}`;
}

// ─────────────────────────────────────────────
// Pickup OTP — alag function (order ke liye)
// Auth OTP se alag rakho — confusion nahi hoga
// ─────────────────────────────────────────────

/**
 * 6-digit pickup OTP generate karo
 * (Auth OTP 4-digit hai, Pickup OTP 6-digit)
 * @returns {string} e.g. "847291"
 */
function generatePickupOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

module.exports = {
  generateOtp,
  otpExpiryDate,
  signToken,
  signRefreshToken,
  verifyToken,
  verifyRefreshToken,
  generateOrderNumber,
  generatePickupOtp,
};