const { body } = require("express-validator");

exports.registerFarmerValidation = [
    body("fullName").notEmpty().withMessage("Full name is required"),

    body("dateOfBirth")
        .optional()
        .isISO8601()
        .withMessage("Invalid date format"),

    body("upiId")
        .optional()
        .matches(/^[\w.-]+@[\w.-]+$/)
        .withMessage("Invalid UPI ID")
];

exports.createPlotValidation = [
    body("plotName").notEmpty().withMessage("Plot name is required"),

    body("areaAcres")
        .optional()
        .isFloat()
        .withMessage("Area must be a number")
];

exports.createCropValidation = [
    body("cropName")
        .notEmpty()
        .withMessage("Crop name is required"),

    body("availableQuantity")
        .optional()
        .isFloat(),

    body("pricePerUnit")
        .optional()
        .isFloat()
];