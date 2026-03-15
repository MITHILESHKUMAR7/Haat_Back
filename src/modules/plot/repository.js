// src/modules/plot/repository.js

const prisma = require('../../config/prismaClient');

async function findAllByFarmerId(farmerId) {
  return prisma.plot.findMany({
    where: { farmerId, isActive: true },
    include: { address: true },
    orderBy: { createdAt: 'desc' },
  });
}

async function findById(id) {
  return prisma.plot.findUnique({
    where: { id },
    include: { address: true, crops: { where: { isActive: true } } },
  });
}

async function create(farmerId, data) {
  return prisma.plot.create({
    data: { farmerId, ...data },
    include: { address: true },
  });
}

async function update(id, data) {
  return prisma.plot.update({
    where: { id },
    data,
    include: { address: true },
  });
}

async function softDelete(id) {
  return prisma.plot.update({ where: { id }, data: { isActive: false } });
}

module.exports = { findAllByFarmerId, findById, create, update, softDelete };
