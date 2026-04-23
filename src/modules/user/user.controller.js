// ============================================================
// user.controller.js
// Request lo → Validate karo → Service call karo → Response do
// Business logic bilkul nahi — service pe delegate karo
// ============================================================

const { validationResult } = require("express-validator");
const userService = require("./user.service");
const logger = require("../../common/logger");
const {
  OK,
  CREATED,
  BAD_REQUEST,
  NOT_FOUND,
  SERVER_ERROR,
  FORBIDDEN,
  CONFLICT,
} = require("../../utils/httpsResponse");

// ─────────────────────────────────────────────
// HELPER: Validation errors check — ek jagah likha
// ─────────────────────────────────────────────
function getValidationErrors(req) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return null;
  return errors.array().map((e) => ({ field: e.path, message: e.msg }));
}

// ─────────────────────────────────────────────
// HELPER: Service errors ko HTTP response mein map karo
// Service specific error codes throw karta hai
// Controller unhe sahi status ke saath return karta hai
// ─────────────────────────────────────────────
function handleServiceError(res, err, context = "") {
  logger.error(`${context} error`, err);

  // Service ne statusCode set kiya hai — use karo
  if (err.statusCode) {
    const code = err.statusCode;
    if (code === 404) return NOT_FOUND(res, err.message === "USER_NOT_FOUND" ? "User not found" : err.message);
    if (code === 403) return FORBIDDEN(res, "Your account has been deactivated. Contact support.");
    if (code === 409) return CONFLICT(res, "Email already in use by another account");
    if (code === 400) return BAD_REQUEST(res, err.message);
  }

  return SERVER_ERROR(res, "Something went wrong");
}

// ─────────────────────────────────────────────
// GET /api/users/me
// Apna profile dekho
// req.user middleware se aata hai (authenticateJWT)
// ─────────────────────────────────────────────
async function getMyProfile(req, res) {
  try {
    const profile = await userService.getMyProfile(req.user.userId);
    return OK(res, profile, "Profile fetched successfully");
  } catch (err) {
    return handleServiceError(res, err, "getMyProfile");
  }
}

// ─────────────────────────────────────────────
// PUT /api/users/me
// Apna profile update karo
// Body: { name?, email?, village?, district?, state? }
// ─────────────────────────────────────────────
async function updateMyProfile(req, res) {
  const validationErrors = getValidationErrors(req);
  if (validationErrors) {
    return BAD_REQUEST(res, "Validation failed", validationErrors);
  }

  // Sirf allowed fields nikalo — extra fields ignore karo
  // role, phone, isActive — yeh change nahi hona chahiye is route se
  const { name, email, village, district, state } = req.body;

  try {
    const updated = await userService.updateMyProfile(req.user.userId, {
      name,
      email,
      village,
      district,
      state,
    });
    return OK(res, updated, "Profile updated successfully");
  } catch (err) {
    return handleServiceError(res, err, "updateMyProfile");
  }
}

// ─────────────────────────────────────────────
// PATCH /api/users/me/profile-image
// Profile image update karo
// Multer middleware controller se pehle chalega
// req.file mein uploaded image info hogi
// ─────────────────────────────────────────────
async function updateProfileImage(req, res) {
  // Multer ne file upload kiya? Check karo
  // imageUrl — multer ke baad cloudinary URL req.body mein ya req.cloudinaryUrl pe
  const imageUrl = req.body.imageUrl || req.cloudinaryUrl;

  if (!imageUrl) {
    return BAD_REQUEST(res, "Image is required. Please upload a file.");
  }

  try {
    const result = await userService.updateMyProfileImage(req.user.userId, imageUrl);
    return OK(res, result, "Profile image updated successfully");
  } catch (err) {
    return handleServiceError(res, err, "updateProfileImage");
  }
}

// ─────────────────────────────────────────────
// PATCH /api/users/fcm-token
// FCM token update karo — push notifications ke liye
// App open hote hi call karo
// Body: { fcmToken: "firebase-token-here" }
// ─────────────────────────────────────────────
async function updateFcmToken(req, res) {
  const validationErrors = getValidationErrors(req);
  if (validationErrors) {
    return BAD_REQUEST(res, "Validation failed", validationErrors);
  }

  const { fcmToken } = req.body;

  try {
    const result = await userService.updateFcmToken(req.user.userId, fcmToken);
    return OK(res, result, "FCM token updated");
  } catch (err) {
    return handleServiceError(res, err, "updateFcmToken");
  }
}

// ─────────────────────────────────────────────
// DELETE /api/users/me
// Apna account delete karo (soft delete)
// Warning: Yeh irreversible hai — confirm karo frontend pe
// ─────────────────────────────────────────────
async function deleteMyAccount(req, res) {
  try {
    await userService.deleteMyAccount(req.user.userId);
    return OK(res, null, "Account deleted successfully. We're sorry to see you go.");
  } catch (err) {
    return handleServiceError(res, err, "deleteMyAccount");
  }
}

// ─────────────────────────────────────────────
// ADMIN CONTROLLERS
// Yahan se neeche sirf ADMIN role access kar sakta hai
// Routes mein requireAdmin middleware lagao
// ─────────────────────────────────────────────

// ─────────────────────────────────────────────
// GET /api/admin/farmers
// Saare farmers ki list — with filters
// Query: ?search=ram&isActive=true&page=1&limit=20
// ─────────────────────────────────────────────
async function getAllUsers(req, res) {
  const { search, isActive, page = 1, limit = 20 } = req.query;

  try {
    const data = await userService.getAllUsers({
      search,
      isActive,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    });
    return OK(res, data, "Farmers fetched successfully");
  } catch (err) {
    return handleServiceError(res, err, "getAllFarmers");
  }
}

// ─────────────────────────────────────────────
// GET /api/admin/farmers
// Saare farmers ki list — with filters
// Query: ?search=ram&isActive=true&page=1&limit=20
// ─────────────────────────────────────────────
async function getAllFarmers(req, res) {
  const { search, isActive, page = 1, limit = 20 } = req.query;

  try {
    const data = await userService.getAllFarmers({
      search,
      isActive,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    });
    return OK(res, data, "Farmers fetched successfully");
  } catch (err) {
    return handleServiceError(res, err, "getAllFarmers");
  }
}

// ─────────────────────────────────────────────
// GET /api/admin/farmers/:id
// Kisi ek farmer ka detail — orders count bhi
// ─────────────────────────────────────────────
async function getFarmerDetail(req, res) {
  const { id } = req.params;

  try {
    const farmer = await userService.getFarmerDetail(id);
    return OK(res, farmer, "Farmer detail fetched");
  } catch (err) {
    return handleServiceError(res, err, "getFarmerDetail");
  }
}

// ─────────────────────────────────────────────
// PATCH /api/admin/users/:id/status
// User ban ya unban karo
// Body: { isActive: false } = ban | { isActive: true } = unban
// ─────────────────────────────────────────────
async function setUserStatus(req, res) {
  const validationErrors = getValidationErrors(req);
  if (validationErrors) {
    return BAD_REQUEST(res, "Validation failed", validationErrors);
  }

  const { id } = req.params;
  const { isActive } = req.body;

  try {
    const updated = await userService.setUserStatus(
      id,
      isActive,
      req.user.userId // Admin ka ID — khud ko ban nahi kar sakta
    );

    const message = isActive
      ? "User account activated successfully"
      : "User account banned successfully";

    return OK(res, updated, message);
  } catch (err) {
    // Specific error messages
    if (err.message === "CANNOT_MODIFY_YOURSELF") {
      return BAD_REQUEST(res, "You cannot modify your own account status");
    }
    return handleServiceError(res, err, "setUserStatus");
  }
}

// ─────────────────────────────────────────────
// GET /api/admin/delivery-boys
// Delivery boys ki list — order assign dropdown ke liye
// Query: ?onlyActive=true
// ─────────────────────────────────────────────
async function getDeliveryBoys(req, res) {
  // onlyActive query param — default true
  const onlyActive = req.query.onlyActive !== "false";

  try {
    const boys = await userService.getDeliveryBoys(onlyActive);
    return OK(res, boys, "Delivery boys fetched");
  } catch (err) {
    return handleServiceError(res, err, "getDeliveryBoys");
  }
}

module.exports = {
  // Farmer / Self
  getMyProfile,
  updateMyProfile,
  updateProfileImage,
  updateFcmToken,
  deleteMyAccount,
  // Admin
  getAllFarmers,
  getFarmerDetail,
  setUserStatus,
  getDeliveryBoys,
  getAllUsers,
};