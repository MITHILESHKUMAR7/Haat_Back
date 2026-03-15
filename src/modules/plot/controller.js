// src/modules/plot/controller.js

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
  if (err.message === 'NOT_FOUND') return res.status(404).json(errorResponse('Plot not found'));
  if (err.message === 'FARMER_NOT_FOUND') return res.status(404).json(errorResponse('Farmer profile not found. Please complete registration first.'));
  logger.error(`${action} error`, err);
  return res.status(500).json(errorResponse(`Failed to ${action}`));
}

async function addPlot(req, res) {
  if (!validate(req, res)) return;
  try {
    const plot = await svc.addPlot(req.user.userId, req.body);
    return res.status(201).json(successResponse('Plot added', plot));
  } catch (e) { return handleError(res, e, 'add plot'); }
}

async function getPlots(req, res) {
  try {
    const plots = await svc.getPlots(req.user.userId);
    return res.status(200).json(successResponse('Plots fetched', plots));
  } catch (e) { return handleError(res, e, 'fetch plots'); }
}

async function getPlotById(req, res) {
  try {
    const plot = await svc.getPlotById(req.user.userId, Number(req.params.id));
    return res.status(200).json(successResponse('Plot fetched', plot));
  } catch (e) { return handleError(res, e, 'fetch plot'); }
}

async function updatePlot(req, res) {
  if (!validate(req, res)) return;
  try {
    const plot = await svc.updatePlot(req.user.userId, Number(req.params.id), req.body);
    return res.status(200).json(successResponse('Plot updated', plot));
  } catch (e) { return handleError(res, e, 'update plot'); }
}

async function deletePlot(req, res) {
  try {
    await svc.deletePlot(req.user.userId, Number(req.params.id));
    return res.status(200).json(successResponse('Plot deleted', null));
  } catch (e) { return handleError(res, e, 'delete plot'); }
}

module.exports = { addPlot, getPlots, getPlotById, updatePlot, deletePlot };
