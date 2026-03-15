// src/common/middleware.js
// Shared Express middlewares

const { verifyToken, errorResponse } = require('./utils');
const logger = require('./logger');

/**
 * JWT Authentication Middleware
 * Reads Authorization: Bearer <token>, verifies it, and attaches req.user
 */
function authenticateJWT(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json(errorResponse('Unauthorized: No token provided'));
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
    return res.status(401).json(errorResponse('Unauthorized: Invalid or expired token'));
  }
}

/**
 * Global error handler — add this last in app.js
 */
function globalErrorHandler(err, req, res, next) {
  logger.error('Unhandled error', err);
  return res.status(500).json(errorResponse('Internal server error'));
}

/**
 * 404 handler
 */
function notFoundHandler(req, res) {
  return res.status(404).json(errorResponse(`Route ${req.method} ${req.originalUrl} not found`));
}

module.exports = {
  authenticateJWT,
  globalErrorHandler,
  notFoundHandler,
};
