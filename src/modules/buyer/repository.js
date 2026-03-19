// src/modules/buyer/repository.js
// All DB operations for the Buyer module

const prisma = require('../../config/prismaClient');

// ─────────────────────────────────────────────────────────────────────────────
// PROFILE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Find buyer by userId, includes user info
 */
async function findByUserId(userId) {
  return prisma.buyer.findUnique({
    where: { userId },
    include: {
      user: {
        select: { id: true, phone: true, altNumber: true, name: true, email: true, role: true, profilePhotoUrl: true },
      },
    },
  });
}

/**
 * Upsert buyer + optionally update User fields simultaneously
 */
async function createOrUpdateBuyer(userId, userFields, buyerFields) {
  
  if (Object.keys(userFields).length > 0) {
    await prisma.user.update({ where: { id: userId }, data: userFields });
  }

  return prisma.buyer.upsert({
    where: { userId },
    update: buyerFields,
    create: { userId, ...buyerFields },
    include: {
      user: {
        select: { id: true, phone: true, altNumber: true, name: true, email: true, role: true, profilePhotoUrl: true },
      },
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// ORDERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Paginated list of orders for a buyer
 */
async function findOrdersByBuyerId(buyerId, { page = 1, limit = 10, status } = {}) {
  const where = { buyerId, ...(status && { status }) };
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        farmer: { include: { user: { select: { id: true, name: true, phone: true } } } },
        cropDetail: { select: { id: true, cropName: true, qualityGrade: true, images: true } },
        payments: { select: { id: true, amount: true, status: true, method: true, paidAt: true } },
        shipments: { select: { id: true, status: true, trackingNumber: true, estimatedArrival: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return { orders, total, page, limit, totalPages: Math.ceil(total / limit) };
}

/**
 * Find single order — only if it belongs to this buyer
 */
async function findOrderByIdAndBuyerId(orderId, buyerId) {
  return prisma.order.findFirst({
    where: { id: orderId, buyerId },
    include: {
      // farmer: { include: { user: { select: { id: true, name: true, phone: true } } } },
      cropDetail: { select: { id: true, cropName: true, qualityGrade: true, images: true, description: true } },
      deliveryAddress: true,
      payments: true,
      shipments: {
        include: { logisticPartner: { select: { id: true, name: true, phone: true } } },
      },
      disputes: { select: { id: true, reason: true, status: true, createdAt: true } },
      reviews: { where: { giverId: { not: undefined } }, select: { id: true, rating: true, comment: true, giverId: true } },
    },
  });
}

/**
 * Create a new order
 */
async function createOrder(buyerId, data) {
  const { quantity, pricePerUnit } = data;
  const totalAmount = (parseFloat(quantity) * parseFloat(pricePerUnit)).toFixed(2);

  return prisma.order.create({
    data: {
      buyerId,
      // farmerId: data.farmerId,
      cropDetailId: data.cropDetailId || null,
      cropName: data.cropName,
      quantity: data.quantity,
      unit: data.unit || 'QUINTAL',
      pricePerUnit: data.pricePerUnit,
      totalAmount,
      deliveryType: data.deliveryType || 'DELIVERY',
      deliveryAddressId: data.deliveryAddressId || null,
      expectedDeliveryAt: data.expectedDeliveryAt ? new Date(data.expectedDeliveryAt) : null,
      notes: data.notes || null,
      status: 'CREATED',
    },
    include: {
      // farmer: { include: { user: { select: { id: true, name: true, phone: true } } } },
      cropDetail: { select: { id: true, cropName: true, qualityGrade: true } },
    },
  });
}

/**
 * Cancel an order (only if status allows it)
 */
async function cancelOrder(orderId, buyerId, cancelledBy, cancellationReason) {
  return prisma.order.update({
    where: { id: orderId },
    data: {
      status: 'CANCELLED',
      cancellationReason,
      cancelledBy,
      cancelledAt: new Date(),
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// PAYMENTS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Get all payments for an order
 */
async function findPaymentsByOrderId(orderId) {
  return prisma.payment.findMany({
    where: { orderId },
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Create payment for an order
 */
async function createPayment(orderId, data) {
  return prisma.payment.create({
    data: {
      orderId,
      amount: data.amount,
      method: data.method,
      status: 'PENDING',
      transactionId: data.transactionId || null,
      gatewayRef: data.gatewayRef || null,
    },
  });
}

/**
 * Recalculate and update order payment status after a new payment
 */
async function recalculateOrderPaymentStatus(orderId) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payments: { where: { status: 'PAID' } } },
  });

  if (!order) return;

  const paidTotal = order.payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
  const orderTotal = parseFloat(order.totalAmount);

  // We store payment status on payments, but order status tracking is separate
  // Just return the totals for service layer to use
  return { paidTotal, orderTotal, remaining: orderTotal - paidTotal };
}

// ─────────────────────────────────────────────────────────────────────────────
// DISPUTES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Find existing open/under_review dispute for an order by this buyer
 */
async function findActiveDisputeByOrderId(orderId, raisedBy) {
  return prisma.dispute.findFirst({
    where: { orderId, raisedBy, status: { in: ['OPEN', 'UNDER_REVIEW'] } },
  });
}

/**
 * Create a dispute
 */
async function createDispute(orderId, raisedBy, data) {
  return prisma.dispute.create({
    data: {
      orderId,
      raisedBy,
      reason: data.reason,
      description: data.description,
      evidence: data.evidence || [],
      status: 'OPEN',
    },
  });
}

/**
 * Get all disputes raised by a buyer (via their orders)
 */
async function findDisputesByBuyerId(buyerId) {
  return prisma.dispute.findMany({
    where: { order: { buyerId } },
    orderBy: { createdAt: 'desc' },
    include: {
      order: { select: { id: true, cropName: true, totalAmount: true, status: true } },
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// REVIEWS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Check if buyer already reviewed this order
 */
async function findReviewByOrderAndGiver(orderId, giverId) {
  return prisma.review.findFirst({ where: { orderId, giverId } });
}

/**
 * Create a review for a farmer (from buyer)
 */
async function createReview(orderId, giverId, farmerId, data) {
  const review = await prisma.review.create({
    data: {
      giverId,
      targetType: 'FARMER',
      // farmerId,
      orderId,
      rating: data.rating,
      comment: data.comment || null,
      images: data.images || [],
    },
  });

  // Update farmer's aggregate rating
  // await _updateFarmerRating(farmerId);

  return review;
}

/**
 * Recalculate and save farmer's avg rating
 */
async function _updateFarmerRating(farmerId) {
  const agg = await prisma.review.aggregate({
    where: { farmerId, isVisible: true },
    _avg: { rating: true },
    _count: { rating: true },
  });

  await prisma.farmer.update({
    where: { id: farmerId },
    data: {
      rating: agg._avg.rating ? parseFloat(agg._avg.rating.toFixed(2)) : null,
      ratingCount: agg._count.rating,
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// CROPS (browse)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Browse available crops with filters
 */
async function findAvailableCrops({ page = 1, limit = 20, cropName, qualityGrade, state, minPrice, maxPrice, organicOnly } = {}) {
  const where = {
    status: 'AVAILABLE',
    ...(cropName && { cropName: { contains: cropName, mode: 'insensitive' } }),
    ...(qualityGrade && { qualityGrade }),
    ...(organicOnly === 'true' && { organicCertified: true }),
    ...(minPrice && { pricePerUnit: { gte: parseFloat(minPrice) } }),
    ...(maxPrice && {
      pricePerUnit: {
        ...(minPrice ? { gte: parseFloat(minPrice) } : {}),
        lte: parseFloat(maxPrice),
      },
    }),
    ...(state && { farm: { state: { equals: state, mode: 'insensitive' } } }),
  };

  const skip = (page - 1) * limit;

  const [crops, total] = await Promise.all([
    prisma.cropDetail.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        farmer: {
          select: {
            id: true,
            rating: true,
            ratingCount: true,
            user: { select: { name: true } },
          },
        },
        farm: { select: { id: true, district: true, state: true } },
      },
    }),
    prisma.cropDetail.count({ where }),
  ]);

  return { crops, total, page, limit, totalPages: Math.ceil(total / limit) };
}

/**
 * Get single crop detail
 */
async function findCropById(cropDetailId) {
  return prisma.cropDetail.findUnique({
    where: { id: cropDetailId },
    include: {
      farmer: {
        include: {
          user: { select: { id: true, name: true, phone: true } },
          farms: { select: { id: true, district: true, state: true, soilType: true, irrigationType: true } },
        },
      },
      farm: true,
      priceHistory: { orderBy: { recordedAt: 'desc' }, take: 10 },
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fetch unread + recent notifications for a user
 */
async function findNotificationsByUserId(userId, { page = 1, limit = 20 } = {}) {
  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.notification.count({ where: { userId } }),
    prisma.notification.count({ where: { userId, isRead: false } }),
  ]);

  return { notifications, total, unreadCount, page, limit, totalPages: Math.ceil(total / limit) };
}

/**
 * Mark one or all notifications as read
 */
async function markNotificationsRead(userId, notificationId = null) {
  const where = notificationId ? { id: notificationId, userId } : { userId, isRead: false };
  return prisma.notification.updateMany({ where, data: { isRead: true, readAt: new Date() } });
}

module.exports = {
  // profile
  findByUserId,
  createOrUpdateBuyer,
  // orders
  findOrdersByBuyerId,
  findOrderByIdAndBuyerId,
  createOrder,
  cancelOrder,
  // payments
  findPaymentsByOrderId,
  createPayment,
  recalculateOrderPaymentStatus,
  // disputes
  findActiveDisputeByOrderId,
  createDispute,
  findDisputesByBuyerId,
  // reviews
  findReviewByOrderAndGiver,
  createReview,
  // crops
  findAvailableCrops,
  findCropById,
  // notifications
  findNotificationsByUserId,
  markNotificationsRead,
};