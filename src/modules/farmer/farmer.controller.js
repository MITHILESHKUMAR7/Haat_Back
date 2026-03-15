const { validationResult } = require("express-validator");
const service = require("./farmer.service");
const { OK, CREATED, BAD_REQUEST, NOT_FOUND, SERVER_ERROR } = require("../../utils/httpsResponse");

exports.registerFarmer = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return BAD_REQUEST(res, "Validation failed", errors.array());
  }
  try {
    const userId = req.user.userId;
    const farmer = await service.registerFarmer(userId, req.body);
    return CREATED(res, farmer, "Farmer profile saved successfully");
  } catch (err) {
    return SERVER_ERROR(res, err.message);
  }
};

exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const farmer = await service.getProfile(userId);
    return OK(res, farmer, "Farmer profile fetched");
  } catch (err) {
    if (err.message === "FARMER_NOT_FOUND") {
      return NOT_FOUND(res, "Farmer profile not found");
    }
    return SERVER_ERROR(res, err.message);
  }
};

exports.createPlot = async (req, res) => {
  try {
    const farmer = await service.getProfile(req.user.userId);
    const plot = await service.createPlot(farmer.id, req.body);
    return CREATED(res, plot, "Plot created successfully");
  } catch (err) {
    return SERVER_ERROR(res, err.message);
  }
};

exports.getPlots = async (req, res) => {
  try {
    const farmer = await service.getProfile(req.user.userId);
    const plots = await service.getPlots(farmer.id);
    return OK(res, plots, "Plots fetched successfully");
  } catch (err) {
    return SERVER_ERROR(res, err.message);
  }
};

exports.createCrop = async (req, res) => {
  try {
    const farmer = await service.getProfile(req.user.userId);
    const crop = await service.createCrop(farmer.id, req.body);
    return CREATED(res, crop, "Crop added successfully");
  } catch (err) {
    return SERVER_ERROR(res, err.message);
  }
};

exports.getCrops = async (req, res) => {
  try {
    const farmer = await service.getProfile(req.user.userId);
    const crops = await service.getCrops(farmer.id);
    return OK(res, crops, "Crops fetched successfully");
  } catch (err) {
    return SERVER_ERROR(res, err.message);
  }
};