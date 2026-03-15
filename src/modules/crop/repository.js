// src/modules/crop/repository.js

const prisma = require('../../config/prismaClient');

const include = {
  plot: { select: { id: true, plotName: true, village: true, district: true } },
};

async function findAllByFarmerId(farmerId, filters = {}) {
  const where = { farmerId, isActive: true };
  if (filters.status)  where.status  = filters.status;
  if (filters.season)  where.season  = filters.season;
  if (filters.cropName) where.cropName = { contains: filters.cropName, mode: 'insensitive' };

  return prisma.cropDetail.findMany({
    where,
    include,
    orderBy: { createdAt: 'desc' },
  });
}

async function findById(id) {
  return prisma.cropDetail.findUnique({ where: { id }, include });
}

async function create(farmerId, data) {
  return prisma.cropDetail.create({ data: { farmerId, ...data }, include });
}

async function update(id, data) {
  return prisma.cropDetail.update({ where: { id }, data, include });
}

async function softDelete(id) {
  return prisma.cropDetail.update({ where: { id }, data: { isActive: false } });
}

module.exports = { findAllByFarmerId, findById, create, update, softDelete };
