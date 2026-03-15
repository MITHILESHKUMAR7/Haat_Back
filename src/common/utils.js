const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Generate a 4-digit random OTP string
 * @returns {string} e.g. "0472"
 */
function generateOtp() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

/**
 * Return a Date object that is `minutes` from now
 * @param {number} minutes
 * @returns {Date}
 */
function otpExpiryDate(minutes = config.otpExpiryMinutes) {
  return new Date(Date.now() + minutes * 60 * 1000);
}

/**
 * Sign a JWT with userId and role
 * @param {{ userId: number, role: string }} payload
 * @returns {string} signed token
 */
function signToken(payload) {
  return jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

/**
 * Verify a JWT and return decoded payload
 * @param {string} token
 * @returns {object} decoded payload
 */
function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret);
}

module.exports = {
  generateOtp,
  otpExpiryDate,
  signToken,
  verifyToken,
};
