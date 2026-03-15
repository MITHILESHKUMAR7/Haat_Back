// src/config/index.js
// Central place for all config values loaded from .env

require('dotenv').config();

const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'fallback_secret_change_me',
  jwtExpiresIn: '30d',
  otpExpiryMinutes: 5,
  isDev: (process.env.NODE_ENV || 'development') === 'development',
};

module.exports = config;
