// src/modules/buyer/routes.js
// Buyer routes — all protected with JWT

const { Router } = require('express');
const { body } = require('express-validator');
const { authenticateJWT } = require('../../common/middleware');
const controller = require('./controller');

const router = Router();

// ── Validation rules ──────────────────────────────────────────────────────────

const registerBuyerValidation = [
  body('businessName').optional().isString().trim().withMessage('Business name must be a string'),
  body('gstNumber')
    .optional()
    .matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/)
    .withMessage('Invalid GST number format'),
  body('panNumber')
    .optional()
    .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)
    .withMessage('Invalid PAN number format'),
  body('addressLine1').optional().isString().trim(),
  body('addressLine2').optional().isString().trim(),
  body('city').optional().isString().trim(),
  body('state').optional().isString().trim(),
  body('pincode')
    .optional()
    .isString()
    .matches(/^\d{6}$/)
    .withMessage('Pincode must be 6 digits'),
  body('bankAccountNumber').optional().isString().trim(),
  body('upiId').optional().isString().trim(),
];

// ── Routes ────────────────────────────────────────────────────────────────────

/**
 * @route  POST /buyer/register
 * @desc   Create or update buyer profile
 * @access Protected (JWT)
 */
router.post('/register', authenticateJWT, registerBuyerValidation, controller.registerBuyer);

/**
 * @route  GET /buyer/profile
 * @desc   Get buyer profile
 * @access Protected (JWT)
 */
router.get('/profile', authenticateJWT, controller.getBuyerProfile);

module.exports = router;
