const { Router } = require("express");
const controller = require("./farmer.controller");
const { authenticateJWT } = require("../../common/middleware");
const validation = require("./farmer.validation");

const router = Router();

router.post("/complete-profile", authenticateJWT, validation.registerFarmerValidation, controller.registerFarmer);
router.get("/get-profile", authenticateJWT, controller.getProfile);
router.post("/plots", authenticateJWT, validation.createPlotValidation, controller.createPlot);
router.get("/plots", authenticateJWT, controller.getPlots);
router.post("/crops", authenticateJWT, validation.createCropValidation, controller.createCrop);
router.get("/crops", authenticateJWT, controller.getCrops);

module.exports = router;