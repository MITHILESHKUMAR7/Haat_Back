// src/common/logger.js
// Simple wrapper around console — swap with winston/pino in production

const config = require('../config');

const logger = {
  /**
   * General info log
   * @param {string} message
   * @param {any} [meta]
   */
  info(message, meta) {
    const ts = new Date().toISOString();
    if (meta !== undefined) {
      console.log(`[INFO] ${ts} — ${message}`, meta);
    } else {
      console.log(`[INFO] ${ts} — ${message}`);
    }
  },

  /**
   * Warning log
   */
  warn(message, meta) {
    const ts = new Date().toISOString();
    console.warn(`[WARN] ${ts} — ${message}`, meta || '');
  },

  /**
   * Error log
   */
  error(message, err) {
    const ts = new Date().toISOString();
    console.error(`[ERROR] ${ts} — ${message}`, err || '');
  },

  /**
   * OTP log — only in development
   */
  otp(phone, otp) {
    if (config.isDev) {
      console.log(`\n[OTP-DEV] 📱 Phone: ${phone} → OTP: ${otp}\n`);
    }
  },
};

module.exports = logger;
