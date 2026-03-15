// src/modules/collection/routes.js

const { Router } = require('express');
const { body } = require('express-validator');
const { authenticateJWT } = require('../../common/middleware');
const ctrl = require('./controller');

const router = Router();

const STATUSES = ['PROMISED','PENDING','RECEIVED','PARTIAL','CANCELLED'];
const UNITS    = ['KG','QUINTAL','TON','GRAM','LITRE','PIECE','DOZEN','BAG'];

const createValidation = [
  body('farmerId').notEmpty().isInt().withMessage('farmerId is required and must be an integer'),
  body('cropName').notEmpty().isString().trim().withMessage('cropName is required'),
  body('promisedQuantity').notEmpty().isFloat({ min: 0 }).withMessage('promisedQuantity is required'),
  body('unit').optional().isIn(UNITS),
  body('status').optional().isIn(STATUSES),
  body('agreedPricePerUnit').optional().isFloat({ min: 0 }),
  body('paidAmount').optional().isFloat({ min: 0 }),
  body('promisedDate').optional().isISO8601(),
  body('scheduledDate').optional().isISO8601(),
  body('dueDate').optional().isISO8601(),
  body('buyerId').optional().isInt(),
  body('cropDetailId').optional().isInt(),
];

const updateValidation = [
  body('status').optional().isIn(STATUSES),
  body('unit').optional().isIn(UNITS),
  body('receivedQuantity').optional().isFloat({ min: 0 }),
  body('promisedQuantity').optional().isFloat({ min: 0 }),
  body('agreedPricePerUnit').optional().isFloat({ min: 0 }),
  body('paidAmount').optional().isFloat({ min: 0 }),
  body('receivedDate').optional().isISO8601(),
  body('scheduledDate').optional().isISO8601(),
];

router.use(authenticateJWT);

// GET  /collection                        → list all (use ?farmerId=1&status=PENDING&cropName=wheat)
// POST /collection                        → create new entry
// GET  /collection/summary/:farmerId      → summary stats for a farmer
// GET  /collection/:id                    → single entry
// PUT  /collection/:id                    → update entry (mark received, update qty, etc.)

router.get('/summary/:farmerId',        ctrl.getFarmerSummary);
router.get('/',                         ctrl.getCollections);
router.post('/', createValidation,      ctrl.createCollection);
router.get('/:id',                      ctrl.getCollectionById);
router.put('/:id', updateValidation,    ctrl.updateCollection);

module.exports = router;
