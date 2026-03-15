// src/modules/crop/controller.js

const { validationResult } = require('express-validator');
const svc = require('./service');
const { successResponse, errorResponse } = require('../../common/utils');
const logger = require('../../common/logger');

function validate(req, res) {
  const e = validationResult(req);
  if (!e.isEmpty()) {
    res.status(400).json({ success: false, message: 'Validation failed', data: e.array().map(x => ({ field: x.path, message: x.msg })) });
    return false;
  }
  return true;
}

function handleError(res, err, action) {
  if (err.message === 'NOT_FOUND') return res.status(404).json(errorResponse('Crop not found'));
  if (err.message === 'FARMER_NOT_FOUND') return res.status(404).json(errorResponse('Farmer profile not found'));
  if (err.message === 'CROP_NAME_REQUIRED') return res.status(400).json(errorResponse('cropName is required'));
  logger.error(`${action} error`, err);
  return res.status(500).json(errorResponse(`Failed to ${action}`));
}

async function addCrop(req, res) {
  if (!validate(req, res)) return;
  try {
    const crop = await svc.addCrop(req.user.userId, req.body);
    return res.status(201).json(successResponse('Crop added', crop));
  } catch (e) { return handleError(res, e, 'add crop'); }
}

async function getCrops(req, res) {
  try {
    // Support query filters: ?status=AVAILABLE&season=RABI&cropName=wheat
    const filters = {
      status: req.query.status,
      season: req.query.season,
      cropName: req.query.cropName,
    };
    const crops = await svc.getCrops(req.user.userId, filters);
    return res.status(200).json(successResponse('Crops fetched', crops));
  } catch (e) { return handleError(res, e, 'fetch crops'); }
}

async function getCropById(req, res) {
  try {
    const crop = await svc.getCropById(req.user.userId, Number(req.params.id));
    return res.status(200).json(successResponse('Crop fetched', crop));
  } catch (e) { return handleError(res, e, 'fetch crop'); }
}

async function updateCrop(req, res) {
  if (!validate(req, res)) return;
  try {
    const crop = await svc.updateCrop(req.user.userId, Number(req.params.id), req.body);
    return res.status(200).json(successResponse('Crop updated', crop));
  } catch (e) { return handleError(res, e, 'update crop'); }
}

async function deleteCrop(req, res) {
  try {
    await svc.deleteCrop(req.user.userId, Number(req.params.id));
    return res.status(200).json(successResponse('Crop deleted', null));
  } catch (e) { return handleError(res, e, 'delete crop'); }
}

module.exports = { addCrop, getCrops, getCropById, updateCrop, deleteCrop };
