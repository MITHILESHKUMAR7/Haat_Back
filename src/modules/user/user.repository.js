// ============================================================
// user.repository.js
// Sirf Prisma queries yahan hain — koi business logic nahi
// User profile, FCM token, aur admin ke liye user management
// ============================================================

const prisma = require("../../config/prismaClient");

// ─────────────────────────────────────────────
// PROFILE QUERIES
// ─────────────────────────────────────────────

/**
 * Apna profile dekho — req.user.userId se
 * Password ya sensitive fields return mat karo
 * select use karo — sirf zaroori fields
 */
async function findProfileById(userId) {
  return prisma.user.findUnique({
    where: {
      id: userId,
      isDeleted: false, // Deleted user ka profile nahi milega
    },
    select: {
      id: true,
      phone: true,
      name: true,
      email: true,
      role: true,
      profileImage: true,
      village: true,
      district: true,
      state: true,
      isActive: true,
      isVerified: true,
      createdAt: true,
      // fcmToken return mat karo — internal field hai
      // refreshTokens return mat karo — sensitive
    },
  });
}

/**
 * Profile update karo — name, email, location info
 * Sirf woh fields update honge jo body mein hain
 * Spread operator se dynamic update
 */
async function updateProfile(userId, data) {
  return prisma.user.update({
    where: {
      id: userId,
      isDeleted: false,
    },
    data: {
      // Har field optional hai — sirf jo aaya woh update hoga
      // undefined values Prisma ignore karta hai automatically
      ...(data.name !== undefined && { name: data.name }),
      ...(data.email !== undefined && { email: data.email }),
      ...(data.village !== undefined && { village: data.village }),
      ...(data.district !== undefined && { district: data.district }),
      ...(data.state !== undefined && { state: data.state }),
    },
    select: {
      id: true,
      phone: true,
      name: true,
      email: true,
      role: true,
      profileImage: true,
      village: true,
      district: true,
      state: true,
      isVerified: true,
    },
  });
}

/**
 * Profile image update karo
 * Cloudinary pe upload hone ke baad URL yahan save hogi
 * Alag function rakha — image upload alag flow hai
 */
async function updateProfileImage(userId, imageUrl) {
  return prisma.user.update({
    where: {
      id: userId,
      isDeleted: false,
    },
    data: {
      profileImage: imageUrl,
    },
    select: {
      id: true,
      profileImage: true,
    },
  });
}

/**
 * FCM token update karo
 * App open hone pe ya login ke baad call hogi
 * Push notifications is token pe jaayengi
 */
async function updateFcmToken(userId, fcmToken) {
  return prisma.user.update({
    where: { id: userId },
    data: { fcmToken },
  });
}

/**
 * FCM token clear karo
 * Logout pe ya invalid token aane pe
 * null set karo — notifications nahi aayengi
 */
async function clearFcmToken(userId) {
  return prisma.user.update({
    where: { id: userId },
    data: { fcmToken: null },
  });
}

/**
 * Soft delete — user ka account band karo
 * isDeleted: true — data DB mein rahega
 * Login nahi kar payega — OTP verify mein check hoga
 */
async function softDeleteUser(userId) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      isDeleted: true,
      isActive: false,
      fcmToken: null, // Notifications bhi band
    },
  });
}

// ─────────────────────────────────────────────
// ADMIN — USER MANAGEMENT QUERIES
// Yeh functions sirf admin routes mein use honge
// ─────────────────────────────────────────────

/**
 * Admin: Saare farmers ki list — with filters + pagination
 * Search by name ya phone
 * isActive filter se banned users dekhna
 */


async function findAllUsers({ search, isActive, skip, take }) {
  // Where condition dynamically banao
  const where = {
    isDeleted: false,
    // isActive filter — agar diya toh lagao, nahi toh sab dikhao
    ...(isActive !== undefined && { isActive }),
    // Search — name ya phone dono mein dhundo
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
      ],
    }),
  };

  // Count aur data dono parallel mein lo — faster
  const [total, farmers] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      select: {
        id: true,
        phone: true,
        name: true,
        email: true,
        profileImage: true,
        village: true,
        district: true,
        state: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
        // Orders count bhi dikhao — kitne orders kiye
        _count: {
          select: { orders: true },
        },
      },
      orderBy: { createdAt: "desc" }, // Naye farmers pehle
      skip,
      take,
    }),
  ]);

  return { total, farmers };
}
async function findAllFarmers({ search, isActive, skip, take }) {
  // Where condition dynamically banao
  const where = {
    role: "FARMER",
    isDeleted: false,
    // isActive filter — agar diya toh lagao, nahi toh sab dikhao
    ...(isActive !== undefined && { isActive }),
    // Search — name ya phone dono mein dhundo
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
      ],
    }),
  };

  // Count aur data dono parallel mein lo — faster
  const [total, farmers] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      select: {
        id: true,
        phone: true,
        name: true,
        email: true,
        profileImage: true,
        village: true,
        district: true,
        state: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
        // Orders count bhi dikhao — kitne orders kiye
        _count: {
          select: { orders: true },
        },
      },
      orderBy: { createdAt: "desc" }, // Naye farmers pehle
      skip,
      take,
    }),
  ]);

  return { total, farmers };
}

/**
 * Admin: Kisi bhi user ko ID se dekho
 * Farmer detail page ke liye
 */
async function findUserByIdAdmin(userId) {
  return prisma.user.findUnique({
    where: {
      id: userId,
      isDeleted: false,
    },
    select: {
      id: true,
      phone: true,
      name: true,
      email: true,
      role: true,
      profileImage: true,
      village: true,
      district: true,
      state: true,
      isActive: true,
      isVerified: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          orders: true,       // Total orders
          addresses: true,    // Saved addresses
        },
      },
    },
  });
}

/**
 * Admin: User ban ya unban karo
 * isActive: false = ban, true = unban
 * Ban hone pe FCM token bhi clear karo
 */
async function setUserActiveStatus(userId, isActive) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      isActive,
      // Ban karte waqt FCM token clear karo — notifications band
      ...(isActive === false && { fcmToken: null }),
    },
    select: {
      id: true,
      phone: true,
      name: true,
      isActive: true,
    },
  });
}

/**
 * Admin: Delivery boys ki list
 * Order assign karne ke liye dropdown
 */
async function findAllDeliveryBoys({ isActive } = {}) {
  return prisma.user.findMany({
    where: {
      role: "DELIVERY_BOY",
      isDeleted: false,
      ...(isActive !== undefined && { isActive }),
    },
    select: {
      id: true,
      name: true,
      phone: true,
      isActive: true,
      // Active delivery orders count — kitne kaam mein hain abhi
      _count: {
        select: {
          deliveryOrders: {
            // Sirf active orders count karo
            where: {
              status: { in: ["OUT_FOR_DELIVERY"] },
            },
          },
        },
      },
    },
    orderBy: { name: "asc" },
  });
}

/**
 * Email already kisi aur ke paas toh nahi — unique check
 * Profile update mein email change karne se pehle check karo
 */
async function findByEmail(email, excludeUserId) {
  return prisma.user.findFirst({
    where: {
      email,
      isDeleted: false,
      // Khud ko exclude karo — apna hi email update kar raha ho toh conflict nahi
      NOT: { id: excludeUserId },
    },
    select: { id: true },
  });
}

module.exports = {
  // Profile
  findProfileById,
  updateProfile,
  updateProfileImage,
  updateFcmToken,
  clearFcmToken,
  softDeleteUser,
  findByEmail,
  // Admin
  findAllFarmers,
  findUserByIdAdmin,
  setUserActiveStatus,
  findAllDeliveryBoys,
  findAllUsers,
};