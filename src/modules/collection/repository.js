// src/modules/collection/repository.js

const prisma = require('../../config/prismaClient');

const include = {
  farmer: { select: { id: true, fullName: true, user: { select: { phone: true } } } },
  buyer:  { select: { id: true, businessName: true } },
  cropDetail: { select: { id: true, cropName: true, variety: true, unit: true } },
};

async function findAll(filters = {}) {
  const where = {};
  if (filters.farmerId) where.farmerId = filters.farmerId;
  if (filters.buyerId)  where.buyerId  = filters.buyerId;
  if (filters.status)   where.status   = filters.status;
  if (filters.cropName) where.cropName = { contains: filters.cropName, mode: 'insensitive' };

  return prisma.collection.findMany({
    where,
    include,
    orderBy: { createdAt: 'desc' },
  });
}

async function findById(id) {
  return prisma.collection.findUnique({ where: { id }, include });
}

async function create(data) {
  return prisma.collection.create({ data, include });
}

async function update(id, data) {
  return prisma.collection.update({ where: { id }, data, include });
}

// Summary stats for a farmer: total promised, pending, received
async function getSummaryByFarmerId(farmerId) {
  const result = await prisma.collection.aggregate({
    where: { farmerId },
    _sum: {
      promisedQuantity: true,
      pendingQuantity:  true,
      receivedQuantity: true,
      totalValue:       true,
      paidAmount:       true,
    },
  });
  return result._sum;
}

// Count by status for a farmer
async function getStatusCountByFarmerId(farmerId) {
  return prisma.collection.groupBy({
    by: ['status'],
    where: { farmerId },
    _count: { id: true },
    _sum:   { promisedQuantity: true, receivedQuantity: true },
  });
}

module.exports = { findAll, findById, create, update, getSummaryByFarmerId, getStatusCountByFarmerId };
