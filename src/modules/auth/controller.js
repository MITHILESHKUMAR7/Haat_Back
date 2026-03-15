// src/modules/auth/controller.js
// Request handling for auth routes — thin layer, delegates to service

const { validationResult } = require('express-validator');
const authService = require('./service');
const { successResponse, errorResponse } = require('../../common/utils');
const logger = require('../../common/logger');

/**
 * POST /auth/send-otp
 */
async function sendOtp(req, res) {
  // Check validation errors from express-validator
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      data: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }

  const { phone, role, name } = req.body;

  try {
    const data = await authService.sendOtp({ phone, role, name });
    return res.status(200).json(successResponse('OTP sent successfully', data));
  } catch (err) {
    logger.error('sendOtp controller error', err);

    // Handle duplicate phone (Prisma unique constraint)
    if (err.code === 'P2002') {
      return res.status(409).json(errorResponse('Phone number conflict. Please try again.'));
    }

    return res.status(500).json(errorResponse('Failed to send OTP. Please try again.'));
  }
}

/**
 * POST /auth/verify-otp
 */
async function verifyOtp(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      data: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }

  const { phone, otp, role } = req.body;

  try {
    const data = await authService.verifyOtp({ phone, otp, role });
    return res.status(200).json(successResponse('Logged in successfully', data));
  } catch (err) {
    logger.error('verifyOtp controller error', err);

    if (err.message === 'USER_NOT_FOUND') {
      return res.status(404).json(errorResponse('User not found. Please request an OTP first.'));
    }

    if (err.message === 'INVALID_OTP') {
      return res.status(400).json(errorResponse('Invalid OTP. Please check and try again.'));
    }

    if (err.message === 'OTP_EXPIRED') {
      return res.status(400).json(errorResponse('OTP has expired. Please request a new one.'));
    }

    if (err.message === 'TRANSACTION_FAILED') {
      return res.status(500).json(errorResponse('Verification failed due to a server error. Please try again.'));
    }

    return res.status(500).json(errorResponse('Something went wrong during verification.'));
  }
}

module.exports = { sendOtp, verifyOtp };
