const { verifyToken } = require('./utils');
const logger = require('./logger');
const { UNAUTHORIZED, SERVER_ERROR, NOT_FOUND } = require('../utils/httpsResponse');

/**
 * JWT Authentication Middleware
 * Reads Authorization: Bearer <token>, verifies it, and attaches req.user
 */
function authenticateJWT(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return UNAUTHORIZED(res, 'Unauthorized: Invalid or expired token');
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    // decoded contains { userId, role, iat, exp }
    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };
    next();
  } catch (err) {
    logger.warn('JWT verification failed', err.message);
    return UNAUTHORIZED(res, 'Unauthorized: Invalid or expired token');
  }
}

/**
 * Global error handler — add this last in app.js
 */
function globalErrorHandler(err, req, res, next) {
  logger.error('Unhandled error', err);
  return SERVER_ERROR(res, 'Internal Server Error');
}

/**
 * 404 handler
 */
function notFoundHandler(req, res) {
  return NOT_FOUND(res, `Route ${req.method} ${req.originalUrl} not found`);
}

module.exports = {
  authenticateJWT,
  globalErrorHandler,
  notFoundHandler,
};
