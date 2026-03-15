// src/modules/farmer/service.js
// Business logic for Farmer module
// NOTE: Address fields are now in the separate Address table.
//       Farmer table only holds personal + financial info.

const farmerRepo = require('./repository');
const logger = require('../../common/logger');

const ALLOWED = [
  'fullName',
  'dateOfBirth',
  'profilePhotoUrl',
  'bankAccountNumber',
  'bankIfscCode',
  'upiId',
];

function clean(data) {
  const out = {};
  for (const f of ALLOWED) {
    if (data[f] !== undefined) out[f] = data[f];
  }
  if (out.dateOfBirth) out.dateOfBirth = new Date(out.dateOfBirth);
  return out;
}

async function registerFarmer(userId, profileData) {
  const farmer = await farmerRepo.createOrUpdateFarmer(userId, clean(profileData));
  logger.info(`Farmer profile saved for userId ${userId}`);
  return mapToDto(farmer);
}

async function getFarmerProfile(userId) {
  const farmer = await farmerRepo.findByUserId(userId);
  if (!farmer) throw new Error('FARMER_NOT_FOUND');
  return mapToDto(farmer);
}

function mapToDto(farmer) {
  return {
    id:                farmer.id,
    userId:            farmer.userId,
    fullName:          farmer.fullName,
    dateOfBirth:       farmer.dateOfBirth,
    profilePhotoUrl:   farmer.profilePhotoUrl,
    bankAccountNumber: farmer.bankAccountNumber ? mask(farmer.bankAccountNumber) : null,
    bankIfscCode:      farmer.bankIfscCode,
    upiId:             farmer.upiId,
    isProfileComplete: farmer.isProfileComplete,
    isActive:          farmer.isActive,
    createdAt:         farmer.createdAt,
    user:              farmer.user || null,
  };
}

function mask(str) {
  if (str.length <= 4) return str;
  return '*'.repeat(str.length - 4) + str.slice(-4);
}

module.exports = { registerFarmer, getFarmerProfile };
