// ============================================================
// user.routes.js
// Sirf routes yahan — middleware chain clearly dikhti hai
// authenticateJWT → (requireAdmin?) → validation → controller
// ============================================================

const { Router } = require("express");
const controller = require("./user.controller");
const {
  updateProfileValidation,
  updateFcmTokenValidation,
  setUserStatusValidation,
  getAllFarmersValidation,
  farmerIdParamValidation,
  getAllUsersValidation,
} = require("./user.validation");
const {
  authenticateJWT,
  requireAdmin,
} = require("../../common/middleware");

const router = Router();

// ─────────────────────────────────────────────
// FARMER / SELF ROUTES
// Sirf apna data — req.user.userId se
// Kisi dusre ka data nahi milega in routes se
// ─────────────────────────────────────────────

/**
 * GET /api/users/me
 * Apna profile dekho
 * Response: { id, phone, name, email, role, profileImage, village, district, state, isVerified }
 */
router.get(
  "/me",
  authenticateJWT,
  controller.getMyProfile
);

/**
 * PUT /api/users/me
 * Profile update karo — name, email, location
 * Body: { name?, email?, village?, district?, state? }
 * NOTE: phone aur role yahan update NAHI hoga
 */
router.put(
  "/me",
  authenticateJWT,
  updateProfileValidation,
  controller.updateMyProfile
);

/**
 * PATCH /api/users/me/profile-image
 * Profile photo update karo
 * Body: { imageUrl: "cloudinary_url" }
 * NOTE: Pehle Cloudinary pe upload karo, URL yahan bhejo
 * Ya multer middleware use karo upload ke liye
 */
router.patch(
  "/me/profile-image",
  authenticateJWT,
  controller.updateProfileImage
);

/**
 * PATCH /api/users/fcm-token
 * Firebase push notification token save karo
 * Body: { fcmToken: "firebase-token" }
 * App open hone pe aur login ke baad call karo
 */
router.patch(
  "/fcm-token",
  authenticateJWT,
  updateFcmTokenValidation,
  controller.updateFcmToken
);

/**
 * DELETE /api/users/me
 * Apna account delete karo (soft delete)
 * Body: {} — kuch nahi chahiye, JWT se userId milega
 * WARNING: Irreversible action — frontend pe confirm dialog dikhao
 */
router.delete(
  "/me",
  authenticateJWT,
  controller.deleteMyAccount
);

// ─────────────────────────────────────────────
// ADMIN ROUTES
// authenticateJWT + requireAdmin dono lagate hain
// FARMER role in routes pe 403 payega
// ─────────────────────────────────────────────

/**
 * GET /api/users/admin/users
 * Saare farmers ki list — search + filter + pagination
 * Query: ?search=ram&isActive=true&page=1&limit=20
 */

router.get(
  "/admin/users",
  authenticateJWT,
  requireAdmin,
  getAllUsersValidation,
  controller.getAllUsers
);

/**
 * GET /api/users/admin/farmers
 * Saare farmers ki list — search + filter + pagination
 * Query: ?search=ram&isActive=true&page=1&limit=20
 */

router.get(
  "/admin/farmers",
  authenticateJWT,
  requireAdmin,
  getAllFarmersValidation,
  controller.getAllFarmers
);

/**
 * GET /api/users/admin/farmers/:id
 * Kisi ek farmer ka complete detail
 * Params: id = farmer ka userId
 */
router.get(
  "/admin/farmers/:id",
  authenticateJWT,
  requireAdmin,
  farmerIdParamValidation,
  controller.getFarmerDetail
);

/**
 * PATCH /api/users/admin/users/:id/status
 * User ko ban ya unban karo
 * Body: { isActive: false } → ban
 * Body: { isActive: true }  → unban
 */
router.patch(
  "/admin/users/:id/status",
  authenticateJWT,
  requireAdmin,
  setUserStatusValidation,
  controller.setUserStatus
);

/**
 * GET /api/users/admin/delivery-boys
 * Delivery boys ki list — order assign karne ke liye
 * Query: ?onlyActive=true (default: true)
 */
router.get(
  "/admin/delivery-boys",
  authenticateJWT,
  requireAdmin,
  controller.getDeliveryBoys
);

module.exports = router;