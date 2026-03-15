// src/modules/crop/routes.js

const { Router } = require('express');
const { body } = require('express-validator');
const { authenticateJWT } = require('../../common/middleware');
const ctrl = require('./controller');

const router = Router();

const SEASONS  = ['KHARIF','RABI','ZAID','PERENNIAL'];
const STATUSES = ['UPCOMING','GROWING','READY','AVAILABLE','RESERVED','SOLD'];
const UNITS    = ['KG','QUINTAL','TON','GRAM','LITRE','PIECE','DOZEN','BAG'];

const validation = [
  body('cropName').optional().isString().trim().notEmpty(),
  body('variety').optional().isString().trim(),
  body('season').optional().isIn(SEASONS).withMessage(`Season must be one of: ${SEASONS.join(', ')}`),
  body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body('unit').optional().isIn(UNITS).withMessage(`Unit must be one of: ${UNITS.join(', ')}`),
  body('totalHarvest').optional().isFloat({ min: 0 }),
  body('availableQuantity').optional().isFloat({ min: 0 }),
  body('pricePerUnit').optional().isFloat({ min: 0 }),
  body('minimumPrice').optional().isFloat({ min: 0 }),
  body('plotId').optional().isInt(),
  body('sowingDate').optional().isISO8601().withMessage('sowingDate must be ISO date e.g. 2024-06-01'),
  body('harvestDate').optional().isISO8601(),
  body('imageUrls').optional().isArray(),
];

router.use(authenticateJWT);

// GET  /crop               → all crops (with optional ?status=&season=&cropName= filters)
// POST /crop               → add crop
// GET  /crop/:id           → single crop
// PUT  /crop/:id           → update crop
// DEL  /crop/:id           → soft delete

router.get('/',         ctrl.getCrops);
router.post('/', validation, ctrl.addCrop);
router.get('/:id',      ctrl.getCropById);
router.put('/:id', validation, ctrl.updateCrop);
router.delete('/:id',   ctrl.deleteCrop);

module.exports = router;
