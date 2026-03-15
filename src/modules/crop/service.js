// src/modules/crop/service.js

const cropRepo = require('./repository');
const farmerRepo = require('../farmer/farmer.repository');
const logger = require('../../common/logger');

const ALLOWED = [
  'cropName', 'variety', 'season', 'plotId',
  'totalHarvest', 'availableQuantity', 'unit',
  'pricePerUnit', 'minimumPrice', 'currency',
  'sowingDate', 'harvestDate', 'listedAt',
  'status', 'imageUrls', 'notes',
];

function clean(data) {
  const out = {};
  for (const f of ALLOWED) if (data[f] !== undefined) out[f] = data[f];

  // Convert date strings to Date objects
  ['sowingDate', 'harvestDate', 'listedAt'].forEach(d => {
    if (out[d]) out[d] = new Date(out[d]);
  });

  // Convert numeric strings to Decimal-compatible numbers
  ['totalHarvest', 'availableQuantity', 'pricePerUnit', 'minimumPrice'].forEach(f => {
    if (out[f] !== undefined) out[f] = parseFloat(out[f]);
  });

  return out;
}

async function getFarmerId(userId) {
  const farmer = await farmerRepo.findByUserId(userId);
  if (!farmer) throw new Error('FARMER_NOT_FOUND');
  return farmer.id;
}

async function addCrop(userId, data) {
  const farmerId = await getFarmerId(userId);
  if (!data.cropName) throw new Error('CROP_NAME_REQUIRED');
  const crop = await cropRepo.create(farmerId, clean(data));
  logger.info(`Crop "${data.cropName}" added for farmerId ${farmerId}`);
  return crop;
}

async function getCrops(userId, filters) {
  const farmerId = await getFarmerId(userId);
  return cropRepo.findAllByFarmerId(farmerId, filters);
}

async function getCropById(userId, id) {
  const farmerId = await getFarmerId(userId);
  const crop = await cropRepo.findById(id);
  if (!crop || crop.farmerId !== farmerId) throw new Error('NOT_FOUND');
  return crop;
}

async function updateCrop(userId, id, data) {
  const farmerId = await getFarmerId(userId);
  const crop = await cropRepo.findById(id);
  if (!crop || crop.farmerId !== farmerId) throw new Error('NOT_FOUND');
  return cropRepo.update(id, clean(data));
}

async function deleteCrop(userId, id) {
  const farmerId = await getFarmerId(userId);
  const crop = await cropRepo.findById(id);
  if (!crop || crop.farmerId !== farmerId) throw new Error('NOT_FOUND');
  await cropRepo.softDelete(id);
  return true;
}

module.exports = { addCrop, getCrops, getCropById, updateCrop, deleteCrop };
