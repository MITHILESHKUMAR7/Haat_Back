const { Router } = require("express");
const controller = require("./auth.controller");
const { sendOtpValidation, verifyOtpValidation } = require("./auth.validation");

const router = Router();

router.post("/send-otp", sendOtpValidation, controller.sendOtp);
router.post("/verify-otp", verifyOtpValidation, controller.verifyOtp);

module.exports = router;