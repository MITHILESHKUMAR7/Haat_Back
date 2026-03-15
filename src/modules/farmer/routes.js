// src/modules/farmer/routes.js

const { Router } = require('express');
const { body } = require('express-validator');
const { authenticateJWT } = require('../../common/middleware');
const controller = require('./controller');

const router = Router();

const validation = [
  body('fullName').optional().isString().trim(),
  body('dateOfBirth').optional().isISO8601().withMessage('dateOfBirth must be ISO date e.g. 1990-05-15'),
  body('profilePhotoUrl').optional().isURL().withMessage('profilePhotoUrl must be a valid URL'),
  body('bankAccountNumber').optional().isString().trim(),
  body('bankIfscCode')
    .optional()
    .matches(/^[A-Z]{4}0[A-Z0-9]{6}$/)
    .withMessage('Invalid IFSC code format'),
  body('upiId').optional().isString().trim(),
];

router.post('/register', authenticateJWT, validation, controller.registerFarmer);
router.get('/profile',   authenticateJWT, controller.getFarmerProfile);

module.exports = router;
