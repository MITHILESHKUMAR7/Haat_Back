// src/modules/plot/routes.js

const { Router } = require('express');
const { body } = require('express-validator');
const { authenticateJWT } = require('../../common/middleware');
const ctrl = require('./controller');

const router = Router();

const validation = [
  body('plotName').optional().isString().trim(),
  body('khasraNumber').optional().isString().trim(),
  body('surveyNumber').optional().isString().trim(),
  body('areaBigha').optional().isFloat({ min: 0 }),
  body('areaAcres').optional().isFloat({ min: 0 }),
  body('areaHectares').optional().isFloat({ min: 0 }),
  body('soilType').optional().isIn(['ALLUVIAL','BLACK','RED','LATERITE','DESERT','MOUNTAIN','OTHER']),
  body('irrigationType').optional().isIn(['RAINFED','CANAL','TUBE_WELL','DRIP','SPRINKLER','POND']),
  body('ownershipType').optional().isIn(['OWNED','LEASED','RENTED','SHARED']),
  body('latitude').optional().isFloat({ min: -90, max: 90 }),
  body('longitude').optional().isFloat({ min: -180, max: 180 }),
];

router.use(authenticateJWT);

// GET  /plot           → all plots of logged-in farmer
// POST /plot           → add new plot
// GET  /plot/:id       → single plot with crops
// PUT  /plot/:id       → update plot
// DEL  /plot/:id       → soft delete plot

router.get('/',         ctrl.getPlots);
router.post('/', validation, ctrl.addPlot);
router.get('/:id',      ctrl.getPlotById);
router.put('/:id', validation, ctrl.updatePlot);
router.delete('/:id',   ctrl.deletePlot);

module.exports = router;
