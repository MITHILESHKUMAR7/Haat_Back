// src/modules/address/service.js

const repo = require('./repository');
const logger = require('../../common/logger');

const ALLOWED = [
  'addressType', 'isPrimary', 'addressLine1', 'addressLine2', 'landmark',
  'village', 'tehsil', 'district', 'state', 'pincode', 'country',
  'latitude', 'longitude',
];

function clean(data) {
  const out = {};
  for (const f of ALLOWED) if (data[f] !== undefined) out[f] = data[f];
  return out;
}

async function addAddress(userId, data) {
  const addr = await repo.create(userId, clean(data));
  logger.info(`Address created for userId ${userId}`);
  return addr;
}

async function getAddresses(userId) {
  return repo.findAllByUserId(userId);
}

async function updateAddress(userId, id, data) {
  const existing = await repo.findById(id);
  if (!existing || existing.userId !== userId) throw new Error('NOT_FOUND');
  return repo.update(id, clean(data));
}

async function deleteAddress(userId, id) {
  const existing = await repo.findById(id);
  if (!existing || existing.userId !== userId) throw new Error('NOT_FOUND');
  await repo.remove(id);
  return true;
}

async function setPrimary(userId, id) {
  const existing = await repo.findById(id);
  if (!existing || existing.userId !== userId) throw new Error('NOT_FOUND');
  return repo.setPrimary(id, userId);
}

module.exports = { addAddress, getAddresses, updateAddress, deleteAddress, setPrimary };
