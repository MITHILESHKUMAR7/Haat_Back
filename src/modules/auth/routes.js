// src/modules/auth/routes.js
// Auth route definitions with express-validator rules

const { Router } = require('express');
const { body } = require('express-validator');
const controller = require('./controller');

const router = Router();

// ── Validation rules ──────────────────────────────────────────────────────────

const sendOtpValidation = [
  body('phone')
    .notEmpty().withMessage('Phone number is required')
    .isMobilePhone().withMessage('Invalid phone number format'),
  body('role')
    .notEmpty().withMessage('Role is required')
    .isIn(['farmer', 'buyer']).withMessage('Role must be "farmer" or "buyer"'),
  body('name')
    .optional()
    .isString().withMessage('Name must be a string')
    .trim(),
];

const verifyOtpValidation = [
  body('phone')
    .notEmpty().withMessage('Phone number is required')
    .isMobilePhone().withMessage('Invalid phone number format'),
  body('otp')
    .notEmpty().withMessage('OTP is required')
    .isLength({ min: 4, max: 4 }).withMessage('OTP must be exactly 4 digits')
    .isNumeric().withMessage('OTP must be numeric'),
  body('role')
    .notEmpty().withMessage('Role is required')
    .isIn(['farmer', 'buyer']).withMessage('Role must be "farmer" or "buyer"'),
];

// ── Routes ────────────────────────────────────────────────────────────────────

/**
 * @route  POST /auth/send-otp
 * @desc   Request an OTP for login/registration
 * @access Public
 */
router.post('/send-otp', sendOtpValidation, controller.sendOtp);

/**
 * @route  POST /auth/verify-otp
 * @desc   Verify OTP and receive JWT
 * @access Public
 */
router.post('/verify-otp', verifyOtpValidation, controller.verifyOtp);

module.exports = router;
