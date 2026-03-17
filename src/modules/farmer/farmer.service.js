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