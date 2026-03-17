const { body } = require("express-validator");

// SEND OTP VALIDATION
const sendOtpValidation = [
    body("phone")
        .notEmpty()
        .withMessage("Phone number is required")
        .isMobilePhone("en-IN")
        .withMessage("Invalid phone number"),

    body("role")
        .notEmpty()
        .withMessage("Role is required")
        .isIn(["farmer", "buyer"])
        .withMessage("Role must be farmer or buyer"),

    body("name")
        .notEmpty()
        .withMessage("Name is required")
        .isString()
        .withMessage("Name must be a string")
        .trim()

];


// VERIFY OTP VALIDATION
const verifyOtpValidation = [
    body("phone")
        .notEmpty()
        .withMessage("Phone number is required")
        .isMobilePhone("en-IN")
        .withMessage("Invalid phone number"),

    body("otp")
        .notEmpty()
        .withMessage("OTP is required")
        .isLength({ min: 4, max: 4 })
        .withMessage("OTP must be 4 digits")
        .isNumeric()
        .withMessage("OTP must be numeric"),

    body("role")
        .notEmpty()
        .withMessage("Role is required")
        .isIn(["farmer", "buyer"])
        .withMessage("Role must be farmer or buyer")

];

module.exports = {
    sendOtpValidation,
    verifyOtpValidation
};