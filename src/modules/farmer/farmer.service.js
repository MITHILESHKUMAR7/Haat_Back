// const farmerRepo = require('./farmer.repository');
// const logger = require('../../common/logger');

// const ALLOWED = [
//   'fullName',
//   'dateOfBirth',
//   'profilePhotoUrl',
//   'bankAccountNumber',
//   'bankIfscCode',
//   'upiId',
// ];

// function clean(data) {
//   const out = {};
//   for (const f of ALLOWED) {
//     if (data[f] !== undefined) out[f] = data[f];
//   }
//   if (out.dateOfBirth) out.dateOfBirth = new Date(out.dateOfBirth);
//   return out;
// }

// async function registerFarmer(userId, profileData) {
//   const farmer = await farmerRepo.createOrUpdateFarmer(userId, clean(profileData));
//   logger.info(`Farmer profile saved for userId ${userId}`);
//   return mapToDto(farmer);
// }

// async function getFarmerProfile(userId) {
//   const farmer = await farmerRepo.findByUserId(userId);
//   if (!farmer) throw new Error('FARMER_NOT_FOUND');
//   return mapToDto(farmer);
// }

// function mapToDto(farmer) {
//   return {
//     id:                farmer.id,
//     userId:            farmer.userId,
//     fullName:          farmer.fullName,
//     dateOfBirth:       farmer.dateOfBirth,
//     profilePhotoUrl:   farmer.profilePhotoUrl,
//     bankAccountNumber: farmer.bankAccountNumber ? mask(farmer.bankAccountNumber) : null,
//     bankIfscCode:      farmer.bankIfscCode,
//     upiId:             farmer.upiId,
//     isProfileComplete: farmer.isProfileComplete,
//     isActive:          farmer.isActive,
//     createdAt:         farmer.createdAt,
//     user:              farmer.user || null,
//   };
// }

// function mask(str) {
//   if (str.length <= 4) return str;
//   return '*'.repeat(str.length - 4) + str.slice(-4);
// }

// module.exports = { registerFarmer, getFarmerProfile };

const repo = require("./farmer.repository");

function clean(data) {
  const out = { ...data };
  if (out.dateOfBirth) {
    out.dateOfBirth = new Date(out.dateOfBirth);
  }
  return out;
}

exports.registerFarmer = async (userId, data) => {
  const cleanedData = clean(data);
  return repo.createOrUpdateFarmer(userId, cleanedData);
};

exports.getProfile = async (userId) => {
  const farmer = await repo.findByUserId(userId);

  if (!farmer) throw new Error("FARMER_NOT_FOUND");

  return farmer;
};

exports.createPlot = (farmerId, data) => {
  return repo.createPlot(farmerId, data);
};

exports.getPlots = (farmerId) => {
  return repo.getPlots(farmerId);
};

exports.updatePlot = (plotId, data) => {
  return repo.updatePlot(plotId, data);
};

exports.deletePlot = (plotId) => {
  return repo.deletePlot(plotId);
};

exports.createCrop = (farmerId, data) => {
  return repo.createCrop(farmerId, data);
};

exports.getCrops = (farmerId) => {
  return repo.getCrops(farmerId);
};

exports.updateCrop = (cropId, data) => {
  return repo.updateCrop(cropId, data);
};

exports.deleteCrop = (cropId) => {
  return repo.deleteCrop(cropId);
};