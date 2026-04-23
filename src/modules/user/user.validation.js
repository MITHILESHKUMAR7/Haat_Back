// ============================================================
// user.validation.js
// express-validator rules — Controller se pehle chalte hain
// Galat input aane se pehle hi rok dete hain
// ============================================================

const { body, param, query } = require("express-validator");

// ─────────────────────────────────────────────
// updateProfile Validation
// PUT /api/users/me
// Saare fields optional — jo bhi aaye valid hona chahiye
// ─────────────────────────────────────────────
const updateProfileValidation = [
  body("name")
    .optional({ nullable: true, checkFalsy: true })
    .isString()
    .withMessage("Name must be a string")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters"),

  body("email")
    .optional({ nullable: true, checkFalsy: true })
    .isEmail()
    .withMessage("Please enter a valid email address")
    .normalizeEmail()
    // normalizeEmail lowercase karta hai — consistent storage
    .isLength({ max: 255 })
    .withMessage("Email too long"),

  body("village")
    .optional({ nullable: true, checkFalsy: true })
    .isString()
    .withMessage("Village must be a string")
    .trim()
    .isLength({ max: 100 })
    .withMessage("Village name too long"),

  body("district")
    .optional({ nullable: true, checkFalsy: true })
    .isString()
    .withMessage("District must be a string")
    .trim()
    .isLength({ max: 100 })
    .withMessage("District name too long"),

  body("state")
    .optional({ nullable: true, checkFalsy: true })
    .isString()
    .withMessage("State must be a string")
    .trim()
    .isLength({ max: 100 })
    .withMessage("State name too long"),
];

// ─────────────────────────────────────────────
// updateFcmToken Validation
// PATCH /api/users/fcm-token
// ─────────────────────────────────────────────
const updateFcmTokenValidation = [
  body("fcmToken")
    .notEmpty()
    .withMessage("FCM token is required")
    .isString()
    .withMessage("FCM token must be a string")
    .isLength({ min: 10 })
    .withMessage("Invalid FCM token format"),
];

// ─────────────────────────────────────────────
// Admin: setUserStatus Validation
// PATCH /api/admin/users/:id/status
// ─────────────────────────────────────────────
const setUserStatusValidation = [
  param("id")
    .notEmpty()
    .withMessage("User ID is required")
    .isString()
    .withMessage("Invalid user ID format"),

  body("isActive")
    .notEmpty()
    .withMessage("isActive field is required")
    .isBoolean()
    .withMessage("isActive must be true or false")
    .toBoolean(), // String "true"/"false" ko boolean mein convert karo
];

// ─────────────────────────────────────────────
// Admin: getAllFarmers Query Validation
// GET /api/admin/farmers
// ─────────────────────────────────────────────
const getAllUsersValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
    .toInt(),

  query("isActive")
    .optional()
    .isIn(["true", "false"])
    .withMessage("isActive must be true or false"),

  query("search")
    .optional()
    .isString()
    .withMessage("Search must be a string")
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search query too long"),
];


// ─────────────────────────────────────────────
// Admin: getAllFarmers Query Validation
// GET /api/admin/farmers
// ─────────────────────────────────────────────
const getAllFarmersValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
    .toInt(),

  query("isActive")
    .optional()
    .isIn(["true", "false"])
    .withMessage("isActive must be true or false"),

  query("search")
    .optional()
    .isString()
    .withMessage("Search must be a string")
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search query too long"),
];

// ─────────────────────────────────────────────
// Admin: getFarmerDetail Param Validation
// GET /api/admin/farmers/:id
// ─────────────────────────────────────────────
const farmerIdParamValidation = [
  param("id")
    .notEmpty()
    .withMessage("Farmer ID is required")
    .isString()
    .withMessage("Invalid farmer ID"),
];

module.exports = {
  updateProfileValidation,
  updateFcmTokenValidation,
  setUserStatusValidation,
  getAllUsersValidation,
  getAllFarmersValidation,
  farmerIdParamValidation,
};