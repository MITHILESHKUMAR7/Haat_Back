// src/modules/address/routes.js

const { Router } = require('express');
const { body } = require('express-validator');
const { authenticateJWT } = require('../../common/middleware');
const ctrl = require('./controller');

const router = Router();

const validation = [
  body('addressType').optional().isIn(['HOME','FARM','WAREHOUSE','OFFICE','OTHER']),
  body('addressLine1').optional().isString().trim(),
  body('village').optional().isString().trim(),
  body('district').optional().isString().trim(),
  body('state').optional().isString().trim(),
  body('pincode').optional().matches(/^\d{6}$/).withMessage('Pincode must be 6 digits'),
  body('latitude').optional().isFloat({ min: -90, max: 90 }),
  body('longitude').optional().isFloat({ min: -180, max: 180 }),
  body('isPrimary').optional().isBoolean(),
];

// All address routes require login
router.use(authenticateJWT);

router.get('/',                ctrl.getAddresses);   // GET  /address
router.post('/', validation,   ctrl.addAddress);      // POST /address
router.put('/:id', validation, ctrl.updateAddress);   // PUT  /address/:id
router.delete('/:id',          ctrl.deleteAddress);   // DEL  /address/:id
router.patch('/:id/primary',   ctrl.setPrimary);      // PATCH /address/:id/primary

module.exports = router;
