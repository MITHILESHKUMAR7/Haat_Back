// src/modules/collection/controller.js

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
  const map = {
    NOT_FOUND:            [404, 'Collection not found'],
    FARMER_ID_REQUIRED:   [400, 'farmerId is required'],
    CROP_NAME_REQUIRED:   [400, 'cropName is required'],
    PROMISED_QTY_REQUIRED:[400, 'promisedQuantity is required'],
  };
  if (map[err.message]) {
    return res.status(map[err.message][0]).json(errorResponse(map[err.message][1]));
  }
  logger.error(`${action} error`, err);
  return res.status(500).json(errorResponse(`Failed to ${action}`));
}

// POST /collection
async function createCollection(req, res) {
  if (!validate(req, res)) return;
  try {
    const collection = await svc.createCollection(req.body);
    return res.status(201).json(successResponse('Collection entry created', collection));
  } catch (e) { return handleError(res, e, 'create collection'); }
}

// GET /collection  (with optional filters)
async function getCollections(req, res) {
  try {
    const { farmerId, buyerId, status, cropName } = req.query;
    const filters = {
      farmerId: farmerId ? Number(farmerId) : undefined,
      buyerId:  buyerId  ? Number(buyerId)  : undefined,
      status,
      cropName,
    };
    const list = await svc.getCollections(filters);
    return res.status(200).json(successResponse('Collections fetched', list));
  } catch (e) { return handleError(res, e, 'fetch collections'); }
}

// GET /collection/:id
async function getCollectionById(req, res) {
  try {
    const c = await svc.getCollectionById(Number(req.params.id));
    return res.status(200).json(successResponse('Collection fetched', c));
  } catch (e) { return handleError(res, e, 'fetch collection'); }
}

// PUT /collection/:id
async function updateCollection(req, res) {
  if (!validate(req, res)) return;
  try {
    const c = await svc.updateCollection(Number(req.params.id), req.body);
    return res.status(200).json(successResponse('Collection updated', c));
  } catch (e) { return handleError(res, e, 'update collection'); }
}

// GET /collection/summary/:farmerId
async function getFarmerSummary(req, res) {
  try {
    const summary = await svc.getFarmerSummary(Number(req.params.farmerId));
    return res.status(200).json(successResponse('Summary fetched', summary));
  } catch (e) { return handleError(res, e, 'fetch summary'); }
}

module.exports = { createCollection, getCollections, getCollectionById, updateCollection, getFarmerSummary };
