// src/modules/buyer/service.js
// Business logic for Buyer module

const buyerRepo = require('./repository');
const logger = require('../../common/logger');

/**
 * Register or update a Buyer's profile
 * @param {number} userId  — from JWT
 * @param {object} profileData  — fields from request body
 */
async function registerBuyer(userId, profileData) {
  // Whitelist allowed fields
  const allowedFields = [
    'businessName',
    'gstNumber',
    'panNumber',
    'addressLine1',
    'addressLine2',
    'city',
    'state',
    'pincode',
    'bankAccountNumber',
    'upiId',
  ];

  const cleanData = {};
  for (const field of allowedFields) {
    if (profileData[field] !== undefined) {
      cleanData[field] = profileData[field];
    }
  }

  const buyer = await buyerRepo.createOrUpdateBuyer(userId, cleanData);
  logger.info(`Buyer profile saved for userId ${userId}`);
  return mapBuyerToDto(buyer);
}

/**
 * Get Buyer profile by userId
 * @param {number} userId
 */
async function getBuyerProfile(userId) {
  const buyer = await buyerRepo.findByUserId(userId);
  if (!buyer) {
    throw new Error('BUYER_NOT_FOUND');
  }
  return mapBuyerToDto(buyer);
}

/**
 * Map raw Prisma buyer object to safe DTO
 * @param {object} buyer
 */
function mapBuyerToDto(buyer) {
  return {
    id: buyer.id,
    userId: buyer.userId,
    businessName: buyer.businessName,
    gstNumber: buyer.gstNumber,
    panNumber: buyer.panNumber
      ? maskPan(buyer.panNumber)
      : null,
    addressLine1: buyer.addressLine1,
    addressLine2: buyer.addressLine2,
    city: buyer.city,
    state: buyer.state,
    pincode: buyer.pincode,
    bankAccountNumber: buyer.bankAccountNumber
      ? maskString(buyer.bankAccountNumber)
      : null,
    upiId: buyer.upiId,
    isProfileComplete: buyer.isProfileComplete,
    createdAt: buyer.createdAt,
    user: buyer.user || null,
  };
}

/** Mask PAN: ABCDE1234F → ABCDE****F */
function maskPan(pan) {
  if (pan.length !== 10) return pan;
  return pan.slice(0, 5) + '****' + pan.slice(-1);
}

/** Mask bank account, show last 4 */
function maskString(str) {
  if (str.length <= 4) return str;
  return '*'.repeat(str.length - 4) + str.slice(-4);
}

module.exports = { registerBuyer, getBuyerProfile };
