// ============================================================
// user.service.js
// Business logic yahan hai — repository se data lo, process karo
// Controller is file ko call karta hai
// ============================================================

const userRepo = require("./user.repository");
const logger = require("../../common/logger");

// ─────────────────────────────────────────────
// PROFILE SERVICES
// ─────────────────────────────────────────────

/**
 * Apna profile lo
 * JWT se userId aata hai — wahi use karo
 * isDeleted check repository mein hoga
 */
async function getMyProfile(userId) {
  const user = await userRepo.findProfileById(userId);

  if (!user) {
    // User deleted ho gaya ya ID galat — dono cover
    const err = new Error("USER_NOT_FOUND");
    err.statusCode = 404;
    throw err;
  }

  if (!user.isActive) {
    // Admin ne ban kiya hai
    const err = new Error("USER_BANNED");
    err.statusCode = 403;
    throw err;
  }

  return user;
}

/**
 * Profile update karo
 * Email duplicate check karo — dusre user ke paas toh nahi
 * Sirf allowed fields update honge — role/phone update allowed nahi
 */
async function updateMyProfile(userId, updateData) {
  // Email change ho raha hai toh duplicate check karo
  if (updateData.email) {
    const emailExists = await userRepo.findByEmail(updateData.email, userId);
    if (emailExists) {
      const err = new Error("EMAIL_ALREADY_EXISTS");
      err.statusCode = 409;
      throw err;
    }
  }

  const updatedUser = await userRepo.updateProfile(userId, updateData);
  logger.info(`Profile updated for user: ${userId}`);

  return updatedUser;
}

/**
 * Profile image update karo
 * Yahan assume karo ki imageUrl already Cloudinary pe upload ho chuka hai
 * Controller mein multer + cloudinary handle karo — service sirf URL save karta hai
 */
async function updateMyProfileImage(userId, imageUrl) {
  if (!imageUrl) {
    const err = new Error("IMAGE_URL_REQUIRED");
    err.statusCode = 400;
    throw err;
  }

  const result = await userRepo.updateProfileImage(userId, imageUrl);
  logger.info(`Profile image updated for user: ${userId}`);

  return result;
}

/**
 * FCM token update karo
 * App open hone pe ya login ke baad call hogi
 * Token invalid ho toh automatically null ho jaayega notification bhejte waqt
 */
async function updateFcmToken(userId, fcmToken) {
  await userRepo.updateFcmToken(userId, fcmToken);
  logger.info(`FCM token updated for user: ${userId}`);
  return { success: true };
}

/**
 * Account delete karo (apna)
 * Soft delete — data rahega, login nahi hoga
 * NOTE: Iske baad logout bhi karo — tokens delete karo
 */
async function deleteMyAccount(userId) {
  const user = await userRepo.findProfileById(userId);
  if (!user) {
    const err = new Error("USER_NOT_FOUND");
    err.statusCode = 404;
    throw err;
  }

  await userRepo.softDeleteUser(userId);
  logger.info(`Account soft deleted: ${userId}`);

  return { success: true };
}

// ─────────────────────────────────────────────
// ADMIN — USER MANAGEMENT SERVICES
// Sirf ADMIN role ke liye — routes mein requireAdmin middleware lagao
// ─────────────────────────────────────────────

/**
 * Admin: Saare farmers ki paginated list
 * Query params se filter aur search
 */



async function getAllUsers({ search, isActive, page = 1, limit = 20 }) {
  // isActive string aata hai query se — boolean mein convert karo
  let isActiveBool;
  if (isActive === "true") isActiveBool = true;
  else if (isActive === "false") isActiveBool = false;
  // undefined toh sab dikhao — filter nahi lagega

  const skip = (page - 1) * limit;
  const take = parseInt(limit, 10);

  const { total, farmers } = await userRepo.findAllUsers({
    search,
    isActive: isActiveBool,
    skip,
    take,
  });

  // _count ko clean format mein do — frontend pe directly use hoga
  const formatted = farmers.map((f) => ({
    ...f,
    totalOrders: f._count.orders,
    _count: undefined, // Hatao — clean response
  }));

  return {
    farmers: formatted,
    pagination: {
      total,
      page: parseInt(page, 10),
      limit: take,
      totalPages: Math.ceil(total / take),
      hasNext: skip + take < total,
      hasPrev: page > 1,
    },
  };
}
async function getAllFarmers({ search, isActive, page = 1, limit = 20 }) {
  // isActive string aata hai query se — boolean mein convert karo
  let isActiveBool;
  if (isActive === "true") isActiveBool = true;
  else if (isActive === "false") isActiveBool = false;
  // undefined toh sab dikhao — filter nahi lagega

  const skip = (page - 1) * limit;
  const take = parseInt(limit, 10);

  const { total, farmers } = await userRepo.findAllFarmers({
    search,
    isActive: isActiveBool,
    skip,
    take,
  });

  // _count ko clean format mein do — frontend pe directly use hoga
  const formatted = farmers.map((f) => ({
    ...f,
    totalOrders: f._count.orders,
    _count: undefined, // Hatao — clean response
  }));

  return {
    farmers: formatted,
    pagination: {
      total,
      page: parseInt(page, 10),
      limit: take,
      totalPages: Math.ceil(total / take),
      hasNext: skip + take < total,
      hasPrev: page > 1,
    },
  };
}

/**
 * Admin: Kisi farmer ka detail dekho
 * Farmer ID se — admin dashboard farmer profile page
 */
async function getFarmerDetail(userId) {
  const user = await userRepo.findUserByIdAdmin(userId);

  if (!user) {
    const err = new Error("USER_NOT_FOUND");
    err.statusCode = 404;
    throw err;
  }

  // _count clean karo
  return {
    ...user,
    totalOrders: user._count.orders,
    totalAddresses: user._count.addresses,
    _count: undefined,
  };
}

/**
 * Admin: User ban ya unban karo
 * Admin khud ko ban nahi kar sakta — check karo
 */
async function setUserStatus(targetUserId, isActive, adminUserId) {
  // Admin khud ko ban karne ki koshish
  if (targetUserId === adminUserId) {
    const err = new Error("CANNOT_MODIFY_YOURSELF");
    err.statusCode = 400;
    throw err;
  }

  const user = await userRepo.findUserByIdAdmin(targetUserId);
  if (!user) {
    const err = new Error("USER_NOT_FOUND");
    err.statusCode = 404;
    throw err;
  }

  // Already us state mein hai toh kuch nahi karna
  if (user.isActive === isActive) {
    const msg = isActive ? "User is already active" : "User is already banned";
    const err = new Error(msg);
    err.statusCode = 400;
    throw err;
  }

  const updated = await userRepo.setUserActiveStatus(targetUserId, isActive);
  logger.info(
    `Admin ${adminUserId} ${isActive ? "unbanned" : "banned"} user: ${targetUserId}`
  );

  return updated;
}

/**
 * Admin: Delivery boys ki list
 * Order assign karne ke waqt dropdown ke liye
 * Active delivery count bhi aayega — kitnee busy hain
 */
async function getDeliveryBoys(onlyActive = true) {
  const boys = await userRepo.findAllDeliveryBoys({
    isActive: onlyActive ? true : undefined,
  });

  // Active delivery orders count clean format mein
  return boys.map((b) => ({
    ...b,
    activeDeliveries: b._count.deliveryOrders,
    _count: undefined,
  }));
}

module.exports = {
  // Profile (Farmer apne liye)
  getMyProfile,
  updateMyProfile,
  updateMyProfileImage,
  updateFcmToken,
  deleteMyAccount,
  // Admin
  getAllFarmers,
  getFarmerDetail,
  setUserStatus,
  getDeliveryBoys,
  getAllUsers,
};