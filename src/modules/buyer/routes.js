// src/modules/buyer/routes.js
// All buyer routes — protected with JWT

const { Router } = require('express');
const { authenticateJWT } = require('../../common/middleware');
const controller = require('./controller');
const {
  registerBuyerValidation,
  listOrdersValidation,
  orderIdParamValidation,
  createOrderValidation,
  cancelOrderValidation,
  createPaymentValidation,
  createDisputeValidation,
  createReviewValidation,
} = require('./validation');

const router = Router();

// ── PROFILE ───────────────────────────────────────────────────────────────────
// POST   /buyer/register        → create or update buyer profile
// GET    /buyer/profile         → get my buyer profile

router.post('/register', authenticateJWT, registerBuyerValidation, controller.registerBuyer);
router.get('/profile', authenticateJWT, controller.getBuyerProfile);

// ── CROPS (browse) ────────────────────────────────────────────────────────────
// GET    /buyer/crops                       → list available crops (with filters)
// GET    /buyer/crops/:cropDetailId         → single crop detail

router.get('/crops', authenticateJWT, controller.browseCrops);
router.get('/crops/:cropDetailId', authenticateJWT, controller.getCropDetail);

// ── ORDERS ────────────────────────────────────────────────────────────────────
// GET    /buyer/orders                      → list my orders (paginated, filterable)
// POST   /buyer/orders                      → place a new order
// GET    /buyer/orders/:orderId             → single order detail
// PATCH  /buyer/orders/:orderId/cancel      → cancel an order

router.get('/orders', authenticateJWT, listOrdersValidation, controller.getMyOrders);
router.post('/orders', authenticateJWT, createOrderValidation, controller.placeOrder);
router.get('/orders/:orderId', authenticateJWT, orderIdParamValidation, controller.getOrderById);
router.patch('/orders/:orderId/cancel', authenticateJWT, cancelOrderValidation, controller.cancelOrder);

// ── PAYMENTS ──────────────────────────────────────────────────────────────────
// GET    /buyer/orders/:orderId/payments    → list payments for an order
// POST   /buyer/orders/:orderId/payments    → record a new payment

router.get('/orders/:orderId/payments', authenticateJWT, orderIdParamValidation, controller.getOrderPayments);
router.post('/orders/:orderId/payments', authenticateJWT, createPaymentValidation, controller.makePayment);

// ── DISPUTES ──────────────────────────────────────────────────────────────────
// GET    /buyer/disputes                    → list my disputes
// POST   /buyer/orders/:orderId/dispute     → raise a dispute for an order

router.get('/disputes', authenticateJWT, controller.getMyDisputes);
router.post('/orders/:orderId/dispute', authenticateJWT, createDisputeValidation, controller.raiseDispute);

// ── REVIEWS ───────────────────────────────────────────────────────────────────
// POST   /buyer/orders/:orderId/review      → review the farmer for a completed order

router.post('/orders/:orderId/review', authenticateJWT, createReviewValidation, controller.reviewFarmer);

// ── NOTIFICATIONS ─────────────────────────────────────────────────────────────
// GET    /buyer/notifications               → list notifications (paginated)
// PATCH  /buyer/notifications/read         → mark one or all as read

router.get('/notifications', authenticateJWT, controller.getNotifications);
router.patch('/notifications/read', authenticateJWT, controller.markNotificationsRead);

module.exports = router;