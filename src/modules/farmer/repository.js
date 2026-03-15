// src/modules/farmer/repository.js
// DB operations for Farmer model

const prisma = require('../../config/prismaClient');

/**
 * Find a Farmer record by userId, including User info
 * @param {number} userId
 */
async function findByUserId(userId) {
  return prisma.farmer.findUnique({
    where: { userId },
    include: {
      user: {
        select: { id: true, phone: true, firstName: true, role: true },
      },
    },
  });
}

/**
 * Create or update a Farmer record linked to userId
 * @param {number} userId
 * @param {object} data  — Farmer fields to update
 */
async function createOrUpdateFarmer(userId, data) {
  return prisma.farmer.upsert({
    where: { userId },
    update: {
      ...data,
      isProfileComplete: true,
    },
    create: {
      userId,
      ...data,
      isProfileComplete: true,
    },
    include: {
      user: {
        select: { id: true, phone: true, firstName: true, role: true },
      },
    },
  });
}

module.exports = { findByUserId, createOrUpdateFarmer };
