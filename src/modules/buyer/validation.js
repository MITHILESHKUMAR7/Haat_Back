// src/modules/buyer/validation.js

const { body, param, query } = require('express-validator');

// ── Profile ───────────────────────────────────────────────────────────────────

const registerBuyerValidation = [
  body('name').optional().isString().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Invalid email address'),
  body('altNumber').optional().matches(/^[6-9]\d{9}$/).withMessage('Invalid alternate phone number'),
  body('dateOfBirth').optional().isISO8601().withMessage('Invalid date format (use ISO 8601)'),

  body('businessName').optional().isString().trim().withMessage('Business name must be a string'),
  body('buyerType')
    .optional()
    .isIn(['RETAILER', 'WHOLESALER', 'EXPORTER', 'PROCESSOR'])
    .withMessage('buyerType must be one of: RETAILER, WHOLESALER, EXPORTER, PROCESSOR'),

  body('gstNumber')
    .optional()
    .matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/)
    .withMessage('Invalid GST number format'),

  body('panNumber')
    .optional()
    .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)
    .withMessage('Invalid PAN number format'),

  body('contactPersonName').optional().isString().trim(),
  body('contactPersonPhone')
    .optional()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Invalid contact person phone'),
  body('contactPersonEmail').optional().isEmail().withMessage('Invalid contact person email'),

  body('deliveryType')
    .optional()
    .isIn(['PICKUP', 'DELIVERY', 'BOTH'])
    .withMessage('deliveryType must be one of: PICKUP, DELIVERY, BOTH'),
  body('pickupAvailable').optional().isBoolean(),

  body('preferredCrops').optional().isArray().withMessage('preferredCrops must be an array'),
  body('preferredCrops.*').optional().isString().trim(),
  body('preferredStates').optional().isArray().withMessage('preferredStates must be an array'),
  body('preferredStates.*').optional().isString().trim(),
];

// ── Orders ────────────────────────────────────────────────────────────────────

const listOrdersValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('status')
    .optional()
    .isIn(['CREATED', 'CONFIRMED', 'IN_PROGRESS', 'READY_FOR_PICKUP', 'SHIPPED', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'DISPUTED'])
    .withMessage('Invalid order status'),
];

const orderIdParamValidation = [
  param('orderId').isInt({ min: 1 }).toInt().withMessage('orderId must be a positive integer'),
];

const createOrderValidation = [
  body('cropDetailId').optional().isInt({ min: 1 }).toInt(),
  // body('farmerId').isInt({ min: 1 }).toInt().withMessage('farmerId is required'),
  body('cropName').isString().trim().notEmpty().withMessage('cropName is required'),
  body('quantity').isDecimal({ decimal_digits: '0,2' }).withMessage('quantity must be a valid decimal'),
  body('unit')
    .isIn(['KG', 'QUINTAL', 'TON', 'GRAM', 'LITRE', 'PIECE', 'DOZEN', 'BAG'])
    .withMessage('Invalid unit'),
  body('pricePerUnit').isDecimal({ decimal_digits: '0,2' }).withMessage('pricePerUnit must be a valid decimal'),
  body('deliveryType').optional().isIn(['PICKUP', 'DELIVERY', 'BOTH']),
  body('deliveryAddressId').optional().isInt({ min: 1 }).toInt(),
  body('expectedDeliveryAt').optional().isISO8601().withMessage('Invalid date format'),
  body('notes').optional().isString().trim().isLength({ max: 500 }),
];

const cancelOrderValidation = [
  param('orderId').isInt({ min: 1 }).toInt(),
  body('cancellationReason').isString().trim().notEmpty().withMessage('Cancellation reason is required'),
];

// ── Payments ──────────────────────────────────────────────────────────────────

const createPaymentValidation = [
  param('orderId').isInt({ min: 1 }).toInt(),
  body('amount').isDecimal({ decimal_digits: '0,2' }).withMessage('amount must be a valid decimal'),
  body('method')
    .isIn(['CASH', 'UPI', 'BANK_TRANSFER', 'CREDIT'])
    .withMessage('method must be one of: CASH, UPI, BANK_TRANSFER, CREDIT'),
  body('transactionId').optional().isString().trim(),
  body('gatewayRef').optional().isString().trim(),
];

// ── Disputes ──────────────────────────────────────────────────────────────────

const createDisputeValidation = [
  param('orderId').isInt({ min: 1 }).toInt(),
  body('reason')
    .isIn(['QUALITY_ISSUE', 'QUANTITY_MISMATCH', 'PAYMENT_DISPUTE', 'DELIVERY_ISSUE', 'FRAUD', 'OTHER'])
    .withMessage('Invalid dispute reason'),
  body('description').isString().trim().notEmpty().isLength({ max: 1000 }).withMessage('Description is required (max 1000 chars)'),
  body('evidence').optional().isArray(),
  body('evidence.*').optional().isURL().withMessage('Each evidence item must be a valid URL'),
];

// ── Reviews ───────────────────────────────────────────────────────────────────

const createReviewValidation = [
  param('orderId').isInt({ min: 1 }).toInt(),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().isString().trim().isLength({ max: 500 }),
  body('images').optional().isArray(),
  body('images.*').optional().isURL().withMessage('Each image must be a valid URL'),
];

module.exports = {
  registerBuyerValidation,
  listOrdersValidation,
  orderIdParamValidation,
  createOrderValidation,
  cancelOrderValidation,
  createPaymentValidation,
  createDisputeValidation,
  createReviewValidation,
};