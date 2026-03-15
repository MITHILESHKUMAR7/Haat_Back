// src/modules/buyer/controller.js
// Request/response layer for Buyer endpoints

const { validationResult } = require('express-validator');
const buyerService = require('./service');
const { successResponse, errorResponse } = require('../../common/utils');
const logger = require('../../common/logger');

/**
 * POST /buyer/register  (protected)
 */
async function registerBuyer(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      data: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }

  const userId = req.user.userId;

  try {
    const buyer = await buyerService.registerBuyer(userId, req.body);
    return res.status(200).json(successResponse('Buyer profile saved successfully', buyer));
  } catch (err) {
    logger.error('registerBuyer controller error', err);
    return res.status(500).json(errorResponse('Failed to save buyer profile'));
  }
}

/**
 * GET /buyer/profile  (protected)
 */
async function getBuyerProfile(req, res) {
  const userId = req.user.userId;

  try {
    const buyer = await buyerService.getBuyerProfile(userId);
    return res.status(200).json(successResponse('Buyer profile fetched', buyer));
  } catch (err) {
    if (err.message === 'BUYER_NOT_FOUND') {
      return res.status(404).json(errorResponse('Buyer profile not found. Please complete registration.'));
    }
    logger.error('getBuyerProfile controller error', err);
    return res.status(500).json(errorResponse('Failed to fetch buyer profile'));
  }
}

module.exports = { registerBuyer, getBuyerProfile };
