// src/modules/address/repository.js

const prisma = require('../../config/prismaClient');

async function findAllByUserId(userId) {
  return prisma.address.findMany({ where: { userId }, orderBy: { isPrimary: 'desc' } });
}

async function findById(id) {
  return prisma.address.findUnique({ where: { id } });
}

async function create(userId, data) {
  // Agar isPrimary true hai, pehle baaki sab ka isPrimary false kar do
  if (data.isPrimary) {
    await prisma.address.updateMany({ where: { userId }, data: { isPrimary: false } });
  }
  return prisma.address.create({ data: { userId, ...data } });
}

async function update(id, data) {
  return prisma.address.update({ where: { id }, data });
}

async function remove(id) {
  return prisma.address.delete({ where: { id } });
}

async function setPrimary(id, userId) {
  await prisma.address.updateMany({ where: { userId }, data: { isPrimary: false } });
  return prisma.address.update({ where: { id }, data: { isPrimary: true } });
}

module.exports = { findAllByUserId, findById, create, update, remove, setPrimary };
