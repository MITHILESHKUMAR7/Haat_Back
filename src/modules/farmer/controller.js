// src/modules/farmer/controller.js
// Request/response layer for Farmer endpoints

const { validationResult } = require('express-validator');
const farmerService = require('./service');
const { successResponse, errorResponse } = require('../../common/utils');
const logger = require('../../common/logger');

/**
 * POST /farmer/register  (protected)
 */
async function registerFarmer(req, res) {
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
    const farmer = await farmerService.registerFarmer(userId, req.body);
    return res.status(200).json(successResponse('Farmer profile saved successfully', farmer));
  } catch (err) {
    logger.error('registerFarmer controller error', err);
    return res.status(500).json(errorResponse('Failed to save farmer profile'));
  }
}

/**
 * GET /farmer/profile  (protected)
 */
async function getFarmerProfile(req, res) {
  const userId = req.user.userId;

  try {
    const farmer = await farmerService.getFarmerProfile(userId);
    return res.status(200).json(successResponse('Farmer profile fetched', farmer));
  } catch (err) {
    if (err.message === 'FARMER_NOT_FOUND') {
      return res.status(404).json(errorResponse('Farmer profile not found. Please complete registration.'));
    }
    logger.error('getFarmerProfile controller error', err);
    return res.status(500).json(errorResponse('Failed to fetch farmer profile'));
  }
}

module.exports = { registerFarmer, getFarmerProfile };
