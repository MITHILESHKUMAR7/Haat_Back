// src/modules/buyer/controller.js

const { validationResult } = require('express-validator');
const service = require('./service');
const {
  OK, CREATED, BAD_REQUEST, NOT_FOUND, SERVER_ERROR, CONFLICT,
} = require('../../utils/httpsResponse');
const logger = require('../../common/logger');

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function validate(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    BAD_REQUEST(res, 'Validation failed', errors.array().map((e) => ({ field: e.path, message: e.msg })));
    return false;
  }
  return true;
}

const ERROR_MAP = {
  BUYER_NOT_FOUND: [404, 'Buyer profile not found. Please complete registration.'],
  ORDER_NOT_FOUND: [404, 'Order not found'],
  CROP_NOT_FOUND: [404, 'Crop not found'],
  CROP_NOT_AVAILABLE: [400, 'This crop is not available for ordering'],
  INSUFFICIENT_QUANTITY: [400, 'Requested quantity exceeds available stock'],
  ORDER_CANNOT_BE_CANCELLED: [400, 'Order cannot be cancelled at this stage'],
  ORDER_IS_CANCELLED: [400, 'Order is already cancelled'],
  ORDER_ALREADY_COMPLETED: [400, 'Order is already completed'],
  CREDIT_LIMIT_EXCEEDED: [400, 'Payment exceeds your available credit limit'],
  DISPUTE_ALREADY_EXISTS: [409, 'An active dispute already exists for this order'],
  DISPUTE_NOT_ALLOWED_FOR_THIS_ORDER_STATUS: [400, 'Dispute cannot be raised for this order at its current status'],
  REVIEW_ALREADY_SUBMITTED: [409, 'You have already reviewed this order'],
  REVIEW_ONLY_ALLOWED_AFTER_DELIVERY: [400, 'Review can only be submitted after order delivery'],
};

function handleError(res, err, context) {
  const mapped = ERROR_MAP[err.message];
  if (mapped) {
    const [code, message] = mapped;
    if (code === 404) return NOT_FOUND(res, message);
    if (code === 409) return CONFLICT(res, message);
    return BAD_REQUEST(res, message);
  }
  logger.error(`${context} error`, err);
  return SERVER_ERROR(res, err.message);
}

// ─────────────────────────────────────────────────────────────────────────────
// PROFILE
// ─────────────────────────────────────────────────────────────────────────────

async function registerBuyer(req, res) {
  if (!validate(req, res)) return;
  try {
    const buyer = await service.registerBuyer(req.user.userId, req.body);
    return OK(res, buyer, 'Buyer profile saved successfully');
  } catch (err) {
    return handleError(res, err, 'registerBuyer');
  }
}

async function getBuyerProfile(req, res) {
  try {
    const buyer = await service.getBuyerProfile(req.user.userId);
    return OK(res, buyer, 'Buyer profile fetched');
  } catch (err) {
    return handleError(res, err, 'getBuyerProfile');
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ORDERS
// ─────────────────────────────────────────────────────────────────────────────

async function getMyOrders(req, res) {
  if (!validate(req, res)) return;
  try {
    const { page, limit, status } = req.query;
    const data = await service.getMyOrders(req.user.userId, {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 10,
      status,
    });
    return OK(res, data, 'Orders fetched');
  } catch (err) {
    return handleError(res, err, 'getMyOrders');
  }
}

async function getOrderById(req, res) {
  if (!validate(req, res)) return;
  try {
    const order = await service.getOrderById(req.user.userId, parseInt(req.params.orderId));
    return OK(res, order, 'Order fetched');
  } catch (err) {
    return handleError(res, err, 'getOrderById');
  }
}

async function placeOrder(req, res) {
  if (!validate(req, res)) return;
  try {
    const order = await service.placeOrder(req.user.userId, req.body);
    return CREATED(res, order, 'Order placed successfully');
  } catch (err) {
    return handleError(res, err, 'placeOrder');
  }
}

async function cancelOrder(req, res) {
  if (!validate(req, res)) return;
  try {
    const order = await service.cancelOrder(
      req.user.userId,
      parseInt(req.params.orderId),
      req.body.cancellationReason,
    );
    return OK(res, order, 'Order cancelled successfully');
  } catch (err) {
    return handleError(res, err, 'cancelOrder');
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PAYMENTS
// ─────────────────────────────────────────────────────────────────────────────

async function getOrderPayments(req, res) {
  if (!validate(req, res)) return;
  try {
    const payments = await service.getOrderPayments(req.user.userId, parseInt(req.params.orderId));
    return OK(res, payments, 'Payments fetched');
  } catch (err) {
    return handleError(res, err, 'getOrderPayments');
  }
}

async function makePayment(req, res) {
  if (!validate(req, res)) return;
  try {
    const result = await service.makePayment(req.user.userId, parseInt(req.params.orderId), req.body);
    return CREATED(res, result, 'Payment recorded successfully');
  } catch (err) {
    return handleError(res, err, 'makePayment');
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DISPUTES
// ─────────────────────────────────────────────────────────────────────────────

async function raiseDispute(req, res) {
  if (!validate(req, res)) return;
  try {
    const dispute = await service.raiseDispute(req.user.userId, parseInt(req.params.orderId), req.body);
    return CREATED(res, dispute, 'Dispute raised successfully');
  } catch (err) {
    return handleError(res, err, 'raiseDispute');
  }
}

async function getMyDisputes(req, res) {
  try {
    const disputes = await service.getMyDisputes(req.user.userId);
    return OK(res, disputes, 'Disputes fetched');
  } catch (err) {
    return handleError(res, err, 'getMyDisputes');
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// REVIEWS
// ─────────────────────────────────────────────────────────────────────────────

async function reviewFarmer(req, res) {
  if (!validate(req, res)) return;
  try {
    const review = await service.reviewFarmer(req.user.userId, parseInt(req.params.orderId), req.body);
    return CREATED(res, review, 'Review submitted successfully');
  } catch (err) {
    return handleError(res, err, 'reviewFarmer');
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CROPS (browse)
// ─────────────────────────────────────────────────────────────────────────────

async function browseCrops(req, res) {
  try {
    const filters = req.query; // page, limit, cropName, qualityGrade, state, minPrice, maxPrice, organicOnly
    const data = await service.browseCrops(filters);
    return OK(res, data, 'Crops fetched');
  } catch (err) {
    return handleError(res, err, 'browseCrops');
  }
}

async function getCropDetail(req, res) {
  try {
    const crop = await service.getCropDetail(parseInt(req.params.cropDetailId));
    return OK(res, crop, 'Crop detail fetched');
  } catch (err) {
    return handleError(res, err, 'getCropDetail');
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────────────────────────────────────

async function getNotifications(req, res) {
  try {
    const { page, limit } = req.query;
    const data = await service.getNotifications(req.user.userId, {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20,
    });
    return OK(res, data, 'Notifications fetched');
  } catch (err) {
    return handleError(res, err, 'getNotifications');
  }
}

async function markNotificationsRead(req, res) {
  try {
    // Optional: pass notificationId in body to mark just one, or mark all
    const { notificationId } = req.body;
    await service.markNotificationsAsRead(req.user.userId, notificationId || null);
    return OK(res, null, notificationId ? 'Notification marked as read' : 'All notifications marked as read');
  } catch (err) {
    return handleError(res, err, 'markNotificationsRead');
  }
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
  markNotificationsRead,
};