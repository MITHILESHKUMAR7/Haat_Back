// src/app.js
// Express application setup — middlewares, routes, error handlers

require('dotenv').config();

const express = require('express');
const app = express();

// ── Core middlewares ──────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Request logger ────────────────────────────────────────────────────────────
const logger = require('./common/logger');
app.use((req, _res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    data: { timestamp: new Date().toISOString() },
  });
});

// ── Module routes ─────────────────────────────────────────────────────────────
const authRoutes       = require('./modules/auth/routes');
const farmerRoutes     = require('./modules/farmer/routes');
const buyerRoutes      = require('./modules/buyer/routes');
const addressRoutes    = require('./modules/address/routes');
const plotRoutes       = require('./modules/plot/routes');
const cropRoutes       = require('./modules/crop/routes');
const collectionRoutes = require('./modules/collection/routes');

app.use('/auth',       authRoutes);        // OTP login
app.use('/farmer',     farmerRoutes);      // farmer profile
app.use('/buyer',      buyerRoutes);       // buyer profile
app.use('/address',    addressRoutes);     // addresses (home/farm/warehouse)
app.use('/plot',       plotRoutes);        // farmer ke khet
app.use('/crop',       cropRoutes);        // farmer ke crops
app.use('/collection', collectionRoutes);  // hamari dealings with farmers

// ── 404 + Global error handlers (must be LAST) ────────────────────────────────
const { notFoundHandler, globalErrorHandler } = require('./common/middleware');
app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;
