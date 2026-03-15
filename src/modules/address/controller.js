// src/modules/address/controller.js

const { validationResult } = require('express-validator');
const svc = require('./service');
const { successResponse, errorResponse } = require('../../common/utils');
const logger = require('../../common/logger');

function handleValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, message: 'Validation failed', data: errors.array().map(e => ({ field: e.path, message: e.msg })) });
    return false;
  }
  return true;
}

async function addAddress(req, res) {
  if (!handleValidation(req, res)) return;
  try {
    const addr = await svc.addAddress(req.user.userId, req.body);
    return res.status(201).json(successResponse('Address added', addr));
  } catch (e) {
    logger.error('addAddress error', e);
    return res.status(500).json(errorResponse('Failed to add address'));
  }
}

async function getAddresses(req, res) {
  try {
    const list = await svc.getAddresses(req.user.userId);
    return res.status(200).json(successResponse('Addresses fetched', list));
  } catch (e) {
    logger.error('getAddresses error', e);
    return res.status(500).json(errorResponse('Failed to fetch addresses'));
  }
}

async function updateAddress(req, res) {
  if (!handleValidation(req, res)) return;
  try {
    const addr = await svc.updateAddress(req.user.userId, Number(req.params.id), req.body);
    return res.status(200).json(successResponse('Address updated', addr));
  } catch (e) {
    if (e.message === 'NOT_FOUND') return res.status(404).json(errorResponse('Address not found'));
    logger.error('updateAddress error', e);
    return res.status(500).json(errorResponse('Failed to update address'));
  }
}

async function deleteAddress(req, res) {
  try {
    await svc.deleteAddress(req.user.userId, Number(req.params.id));
    return res.status(200).json(successResponse('Address deleted', null));
  } catch (e) {
    if (e.message === 'NOT_FOUND') return res.status(404).json(errorResponse('Address not found'));
    logger.error('deleteAddress error', e);
    return res.status(500).json(errorResponse('Failed to delete address'));
  }
}

async function setPrimary(req, res) {
  try {
    const addr = await svc.setPrimary(req.user.userId, Number(req.params.id));
    return res.status(200).json(successResponse('Primary address updated', addr));
  } catch (e) {
    if (e.message === 'NOT_FOUND') return res.status(404).json(errorResponse('Address not found'));
    logger.error('setPrimary error', e);
    return res.status(500).json(errorResponse('Failed to set primary address'));
  }
}

module.exports = { addAddress, getAddresses, updateAddress, deleteAddress, setPrimary };
