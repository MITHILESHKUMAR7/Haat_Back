// src/modules/buyer/service.js
// Business logic for Buyer module

const repo = require('./repository');
const logger = require('../../common/logger');

// ─────────────────────────────────────────────────────────────────────────────
// PROFILE
// ─────────────────────────────────────────────────────────────────────────────

const USER_FIELDS = ['name', 'email', 'altNumber', 'dateOfBirth', 'profilePhotoUrl'];

const BUYER_FIELDS = [
  'businessName', 'buyerType', 'gstNumber', 'panNumber',
  'contactPersonName', 'contactPersonPhone', 'contactPersonEmail',
  'deliveryType', 'pickupAvailable', 'preferredCrops', 'preferredStates',
];

async function registerBuyer(userId, body) {
  const userFields = {};
  const buyerFields = {}; 
  for(const field of USER_FIELDS){
    if(body[field]!==undefined){
      userFields[field]=body[field];
    }
  }

  for(const field of BUYER_FIELDS){
    if(body[field]!==undefined){
      buyerFields[field]=body[field];
    }
  }

  // const userFields = _pick(body, USER_FIELDS);
  // const buyerFields = _pick(body, BUYER_FIELDS);

  const buyer = await repo.createOrUpdateBuyer(userId, userFields, buyerFields);
  logger.info(`Buyer profile saved for userId ${userId}`);
  return mapBuyerToDto(buyer);
}

async function getBuyerProfile(userId) {
  const buyer = await repo.findByUserId(userId);
  if (!buyer) throw new Error('BUYER_NOT_FOUND');
  return mapBuyerToDto(buyer);
}

// ─────────────────────────────────────────────────────────────────────────────
// ORDERS
// ─────────────────────────────────────────────────────────────────────────────

async function getMyOrders(userId, filters) {
  const buyer = await _requireBuyer(userId);
  return repo.findOrdersByBuyerId(buyer.id, filters);
}

async function getOrderById(userId, orderId) {
  const buyer = await _requireBuyer(userId);
  const order = await repo.findOrderByIdAndBuyerId(orderId, buyer.id);
  if (!order) throw new Error('ORDER_NOT_FOUND');
  return order;
}

async function placeOrder(userId, body) {
  const buyer = await _requireBuyer(userId);

  // If cropDetailId provided, verify it exists and is available
  if (body.cropDetailId) {
    const crop = await repo.findCropById(body.cropDetailId);
    if (!crop) throw new Error('CROP_NOT_FOUND');
    if (crop.status !== 'AVAILABLE') throw new Error('CROP_NOT_AVAILABLE');
    if (crop.availableQuantity && parseFloat(body.quantity) > parseFloat(crop.availableQuantity)) {
      throw new Error('INSUFFICIENT_QUANTITY');
    }
  }

  const order = await repo.createOrder(buyer.id, body);
  logger.info(`Order created: orderId=${order.id} buyerId=${buyer.id}`);
  return order;
}

async function cancelOrder(userId, orderId, cancellationReason) {
  const buyer = await _requireBuyer(userId);
  const order = await repo.findOrderByIdAndBuyerId(orderId, buyer.id);

  if (!order) throw new Error('ORDER_NOT_FOUND');

  const cancellableStatuses = ['CREATED', 'CONFIRMED'];
  if (!cancellableStatuses.includes(order.status)) {
    throw new Error('ORDER_CANNOT_BE_CANCELLED');
  }

  return repo.cancelOrder(orderId, buyer.id, userId, cancellationReason);
}

// ─────────────────────────────────────────────────────────────────────────────
// PAYMENTS
// ─────────────────────────────────────────────────────────────────────────────

async function getOrderPayments(userId, orderId) {
  const buyer = await _requireBuyer(userId);
  const order = await repo.findOrderByIdAndBuyerId(orderId, buyer.id);
  if (!order) throw new Error('ORDER_NOT_FOUND');

  return repo.findPaymentsByOrderId(orderId);
}

async function makePayment(userId, orderId, body) {
  const buyer = await _requireBuyer(userId);
  const order = await repo.findOrderByIdAndBuyerId(orderId, buyer.id);

  if (!order) throw new Error('ORDER_NOT_FOUND');
  if (order.status === 'CANCELLED') throw new Error('ORDER_IS_CANCELLED');
  if (order.status === 'COMPLETED') throw new Error('ORDER_ALREADY_COMPLETED');

  // Check credit limit if paying via CREDIT
  if (body.method === 'CREDIT') {
    const available = parseFloat(buyer.creditLimit || 0) - parseFloat(buyer.creditUsed || 0);
    if (parseFloat(body.amount) > available) {
      throw new Error('CREDIT_LIMIT_EXCEEDED');
    }
  }

  const payment = await repo.createPayment(orderId, body);
  const summary = await repo.recalculateOrderPaymentStatus(orderId);

  logger.info(`Payment created: paymentId=${payment.id} orderId=${orderId} amount=${body.amount}`);
  return { payment, paymentSummary: summary };
}

// ─────────────────────────────────────────────────────────────────────────────
// DISPUTES
// ─────────────────────────────────────────────────────────────────────────────

async function raiseDispute(userId, orderId, body) {
  const buyer = await _requireBuyer(userId);
  const order = await repo.findOrderByIdAndBuyerId(orderId, buyer.id);

  if (!order) throw new Error('ORDER_NOT_FOUND');

  const allowedStatuses = ['CONFIRMED', 'IN_PROGRESS', 'SHIPPED', 'DELIVERED', 'COMPLETED'];
  if (!allowedStatuses.includes(order.status)) {
    throw new Error('DISPUTE_NOT_ALLOWED_FOR_THIS_ORDER_STATUS');
  }

  const existing = await repo.findActiveDisputeByOrderId(orderId, userId);
  if (existing) throw new Error('DISPUTE_ALREADY_EXISTS');

  const dispute = await repo.createDispute(orderId, userId, body);
  logger.info(`Dispute raised: disputeId=${dispute.id} orderId=${orderId} userId=${userId}`);
  return dispute;
}

async function getMyDisputes(userId) {
  const buyer = await _requireBuyer(userId);
  return repo.findDisputesByBuyerId(buyer.id);
}

// ─────────────────────────────────────────────────────────────────────────────
// REVIEWS
// ─────────────────────────────────────────────────────────────────────────────

async function reviewFarmer(userId, orderId, body) {
  const buyer = await _requireBuyer(userId);
  const order = await repo.findOrderByIdAndBuyerId(orderId, buyer.id);

  if (!order) throw new Error('ORDER_NOT_FOUND');
  if (!['DELIVERED', 'COMPLETED'].includes(order.status)) {
    throw new Error('REVIEW_ONLY_ALLOWED_AFTER_DELIVERY');
  }

  const existing = await repo.findReviewByOrderAndGiver(orderId, userId);
  if (existing) throw new Error('REVIEW_ALREADY_SUBMITTED');

  const review = await repo.createReview(orderId, userId, order.farmerId, body);
  logger.info(`Review submitted: reviewId=${review.id} orderId=${orderId}`);
  return review;
}

// ─────────────────────────────────────────────────────────────────────────────
// CROPS (browse)
// ─────────────────────────────────────────────────────────────────────────────

async function browseCrops(filters) {
  return repo.findAvailableCrops(filters);
}

async function getCropDetail(cropDetailId) {
  const crop = await repo.findCropById(cropDetailId);
  if (!crop) throw new Error('CROP_NOT_FOUND');
  return crop;
}

// ─────────────────────────────────────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────────────────────────────────────

async function getNotifications(userId, pagination) {
  return repo.findNotificationsByUserId(userId, pagination);
}

async function markNotificationsAsRead(userId, notificationId = null) {
  return repo.markNotificationsRead(userId, notificationId);
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

async function _requireBuyer(userId) {
  const buyer = await repo.findByUserId(userId);
  if (!buyer) throw new Error('BUYER_NOT_FOUND');
  return buyer;
}

function _pick(obj, keys) {
  const result = {};
  for (const key of keys) {
    if (obj[key] !== undefined) result[key] = obj[key];
  }
  return result;
}

function mapBuyerToDto(buyer) {
  return {
    id: buyer.id,
    userId: buyer.userId,
    businessName: buyer.businessName,
    buyerType: buyer.buyerType,
    gstNumber: buyer.gstNumber,
    panNumber: buyer.panNumber ? _maskPan(buyer.panNumber) : null,
    contactPersonName: buyer.contactPersonName,
    contactPersonPhone: buyer.contactPersonPhone,
    contactPersonEmail: buyer.contactPersonEmail,
    deliveryType: buyer.deliveryType,
    pickupAvailable: buyer.pickupAvailable,
    preferredCrops: buyer.preferredCrops,
    preferredStates: buyer.preferredStates,
    verificationLevel: buyer.verificationLevel,
    creditLimit: buyer.creditLimit,
    creditUsed: buyer.creditUsed,
    totalOrders: buyer.totalOrders,
    totalSpent: buyer.totalSpent,
    rating: buyer.rating,
    ratingCount: buyer.ratingCount,
    createdAt: buyer.createdAt,
    user: buyer.user || null,
  };
}

function _maskPan(pan) {
  if (!pan || pan.length !== 10) return pan;
  return pan.slice(0, 5) + '****' + pan.slice(-1);
}

module.exports = {
  registerBuyer,
  getBuyerProfile,
  getMyOrders,
  getOrderById,
  placeOrder,
  cancelOrder,
  getOrderPayments,
  makePayment,
  raiseDispute,
  getMyDisputes,
  reviewFarmer,
  browseCrops,
  getCropDetail,
  getNotifications,
  markNotificationsAsRead,
};