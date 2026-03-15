// src/modules/buyer/repository.js
// DB operations for Buyer model

const prisma = require('../../config/prismaClient');

/**
 * Find a Buyer record by userId, including User info
 * @param {number} userId
 */
async function findByUserId(userId) {
  return prisma.buyer.findUnique({
    where: { userId },
    include: {
      user: {
        select: { id: true, phone: true, firstName: true, role: true },
      },
    },
  });
}

/**
 * Create or update a Buyer record linked to userId
 * @param {number} userId
 * @param {object} data  — Buyer fields to update
 */
async function createOrUpdateBuyer(userId, data) {
  return prisma.buyer.upsert({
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

module.exports = { findByUserId, createOrUpdateBuyer };
