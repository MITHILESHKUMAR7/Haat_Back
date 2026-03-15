const prisma = require('../../config/prismaClient');

exports.findByUserId = (userId) => {
  return prisma.farmer.findUnique({
    where: { userId }
  });
};

exports.createOrUpdateFarmer = (userId, data) => {
  return prisma.farmer.upsert({
    where: { userId },
    update: data,
    create: {
      userId,
      ...data
    }
  });
};

exports.createPlot = (farmerId, data) => {
  return prisma.plot.create({
    data: {
      farmerId,
      ...data
    }
  });
};

exports.getPlots = (farmerId) => {
  return prisma.plot.findMany({
    where: { farmerId }
  });
};

exports.getPlotById = (plotId) => {
  return prisma.plot.findUnique({
    where: { id: plotId }
  });
};

exports.updatePlot = (plotId, data) => {
  return prisma.plot.update({
    where: { id: plotId },
    data
  });
};

exports.deletePlot = (plotId) => {
  return prisma.plot.delete({
    where: { id: plotId }
  });
};

exports.createCrop = (farmerId, data) => {
  return prisma.cropDetail.create({
    data: {
      farmerId,
      ...data
    }
  });
};

exports.getCrops = (farmerId) => {
  return prisma.cropDetail.findMany({
    where: { farmerId }
  });
};

exports.getCropById = (cropId) => {
  return prisma.cropDetail.findUnique({
    where: { id: cropId }
  });
};

exports.updateCrop = (cropId, data) => {
  return prisma.cropDetail.update({
    where: { id: cropId },
    data
  });
};

exports.deleteCrop = (cropId) => {
  return prisma.cropDetail.delete({
    where: { id: cropId }
  });
};