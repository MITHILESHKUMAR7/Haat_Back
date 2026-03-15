// src/modules/plot/service.js

const plotRepo = require('./repository');
const farmerRepo = require('../farmer/farmer.repository');
const logger = require('../../common/logger');

const ALLOWED = [
  'plotName', 'khasraNumber', 'surveyNumber',
  'areaBigha', 'areaAcres', 'areaHectares',
  'village', 'district', 'state', 'latitude', 'longitude',
  'soilType', 'irrigationType', 'ownershipType',
  'addressId', 'notes',
];

function clean(data) {
  const out = {};
  for (const f of ALLOWED) if (data[f] !== undefined) out[f] = data[f];
  return out;
}

async function getFarmerId(userId) {
  const farmer = await farmerRepo.findByUserId(userId);
  if (!farmer) throw new Error('FARMER_NOT_FOUND');
  return farmer.id;
}

async function addPlot(userId, data) {
  const farmerId = await getFarmerId(userId);
  const plot = await plotRepo.create(farmerId, clean(data));
  logger.info(`Plot created for farmerId ${farmerId}`);
  return plot;
}

async function getPlots(userId) {
  const farmerId = await getFarmerId(userId);
  return plotRepo.findAllByFarmerId(farmerId);
}

async function getPlotById(userId, id) {
  const farmerId = await getFarmerId(userId);
  const plot = await plotRepo.findById(id);
  if (!plot || plot.farmerId !== farmerId) throw new Error('NOT_FOUND');
  return plot;
}

async function updatePlot(userId, id, data) {
  const farmerId = await getFarmerId(userId);
  const plot = await plotRepo.findById(id);
  if (!plot || plot.farmerId !== farmerId) throw new Error('NOT_FOUND');
  return plotRepo.update(id, clean(data));
}

async function deletePlot(userId, id) {
  const farmerId = await getFarmerId(userId);
  const plot = await plotRepo.findById(id);
  if (!plot || plot.farmerId !== farmerId) throw new Error('NOT_FOUND');
  await plotRepo.softDelete(id);
  return true;
}

module.exports = { addPlot, getPlots, getPlotById, updatePlot, deletePlot };
