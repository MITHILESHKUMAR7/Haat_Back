// src/modules/collection/service.js

const repo = require('./repository');
const farmerRepo = require('../farmer/farmer.repository');
const logger = require('../../common/logger');

const ALLOWED_CREATE = [
  'farmerId', 'buyerId', 'cropDetailId', 'cropName',
  'promisedQuantity', 'pendingQuantity', 'receivedQuantity', 'unit',
  'agreedPricePerUnit', 'totalValue', 'paidAmount', 'currency',
  'status', 'promisedDate', 'scheduledDate', 'receivedDate', 'dueDate',
  'notes', 'internalNotes', 'createdBy',
];

const ALLOWED_UPDATE = [
  'cropName', 'buyerId',
  'promisedQuantity', 'pendingQuantity', 'receivedQuantity', 'unit',
  'agreedPricePerUnit', 'totalValue', 'paidAmount',
  'status', 'promisedDate', 'scheduledDate', 'receivedDate', 'dueDate',
  'notes', 'internalNotes', 'updatedBy',
];

function clean(data, allowed) {
  const out = {};
  for (const f of allowed) if (data[f] !== undefined) out[f] = data[f];
  // Convert date strings
  ['promisedDate','scheduledDate','receivedDate','dueDate'].forEach(d => {
    if (out[d]) out[d] = new Date(out[d]);
  });
  // Convert numerics
  ['promisedQuantity','pendingQuantity','receivedQuantity','agreedPricePerUnit','totalValue','paidAmount'].forEach(f => {
    if (out[f] !== undefined) out[f] = parseFloat(out[f]);
  });
  return out;
}

// Auto-calculate pendingQuantity = promised - received
function calcPending(data) {
  const promised = parseFloat(data.promisedQuantity || 0);
  const received = parseFloat(data.receivedQuantity || 0);
  return Math.max(0, promised - received);
}

// Auto-calculate totalValue if agreedPrice is provided
function calcTotal(data) {
  if (data.agreedPricePerUnit && data.promisedQuantity) {
    return parseFloat(data.agreedPricePerUnit) * parseFloat(data.promisedQuantity);
  }
  return data.totalValue || null;
}

async function createCollection(data) {
  if (!data.farmerId)    throw new Error('FARMER_ID_REQUIRED');
  if (!data.cropName)    throw new Error('CROP_NAME_REQUIRED');
  if (!data.promisedQuantity) throw new Error('PROMISED_QTY_REQUIRED');

  const cleanData = clean(data, ALLOWED_CREATE);

  // Auto-fill calculated fields
  cleanData.pendingQuantity = data.pendingQuantity !== undefined
    ? parseFloat(data.pendingQuantity)
    : calcPending(cleanData);
  cleanData.totalValue = calcTotal(cleanData);

  const collection = await repo.create(cleanData);
  logger.info(`Collection created for farmerId ${data.farmerId} — crop: ${data.cropName}`);
  return collection;
}

async function getCollections(filters) {
  return repo.findAll(filters);
}

async function getCollectionById(id) {
  const c = await repo.findById(id);
  if (!c) throw new Error('NOT_FOUND');
  return c;
}

async function updateCollection(id, data) {
  const existing = await repo.findById(id);
  if (!existing) throw new Error('NOT_FOUND');

  const cleanData = clean(data, ALLOWED_UPDATE);

  // Recalculate pending if quantities changed
  const newPromised = cleanData.promisedQuantity !== undefined ? cleanData.promisedQuantity : parseFloat(existing.promisedQuantity);
  const newReceived = cleanData.receivedQuantity !== undefined ? cleanData.receivedQuantity : parseFloat(existing.receivedQuantity);
  cleanData.pendingQuantity = Math.max(0, newPromised - newReceived);

  // Auto-update status based on quantities
  if (!data.status) {
    if (newReceived === 0) cleanData.status = 'PENDING';
    else if (newReceived >= newPromised) cleanData.status = 'RECEIVED';
    else cleanData.status = 'PARTIAL';
  }

  return repo.update(id, cleanData);
}

async function getFarmerSummary(farmerId) {
  const [sums, statusCounts] = await Promise.all([
    repo.getSummaryByFarmerId(farmerId),
    repo.getStatusCountByFarmerId(farmerId),
  ]);

  return {
    totals: {
      promisedQuantity: sums.promisedQuantity || 0,
      pendingQuantity:  sums.pendingQuantity  || 0,
      receivedQuantity: sums.receivedQuantity || 0,
      totalValue:       sums.totalValue       || 0,
      paidAmount:       sums.paidAmount       || 0,
      balanceAmount:    (parseFloat(sums.totalValue || 0) - parseFloat(sums.paidAmount || 0)).toFixed(2),
    },
    byStatus: statusCounts,
  };
}

module.exports = {
  createCollection, getCollections, getCollectionById,
  updateCollection, getFarmerSummary,
};
