// ============================================================
// common/middleware.js
// Reusable middleware — poore project mein use honge
// app.js mein mount karoge
// ============================================================

const { verifyToken } = require("./utils");
const logger = require("./logger");
const {
  UNAUTHORIZED,
  SERVER_ERROR,
  NOT_FOUND,
  FORBIDDEN,
} = require("../utils/httpsResponse");

// ─────────────────────────────────────────────
// authenticateJWT
// Protected routes pe lagao
// Authorization: Bearer <accessToken> header check karta hai
// req.user mein { userId, role } attach karta hai
// ─────────────────────────────────────────────
function authenticateJWT(req, res, next) {
  const authHeader = req.headers["authorization"];

  // Header hona chahiye aur "Bearer " se start hona chahiye
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return UNAUTHORIZED(res, "Authorization header missing or invalid");
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return UNAUTHORIZED(res, "Token not provided");
  }

  try {
    const decoded = verifyToken(token);
    // decoded = { userId, role, iat, exp }
    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };
    next();
  } catch (err) {
    logger.warn("JWT verification failed", err.message);

    // jwt.verify alag alag errors throw karta hai
    if (err.name === "TokenExpiredError") {
      return UNAUTHORIZED(res, "Access token expired. Please refresh your token.");
    }
    if (err.name === "JsonWebTokenError") {
      return UNAUTHORIZED(res, "Invalid token. Please login again.");
    }

    return UNAUTHORIZED(res, "Unauthorized");
  }
}

// ─────────────────────────────────────────────
// requireRole
// Role-based access control
// Usage: router.get('/admin', authenticateJWT, requireRole('ADMIN'), controller)
// ─────────────────────────────────────────────
function requireRole(...roles) {
  // ...roles se multiple roles de sakte ho
  // e.g. requireRole('ADMIN', 'DELIVERY_BOY')
  return (req, res, next) => {
    if (!req.user) {
      return UNAUTHORIZED(res, "Not authenticated");
    }
    if (!roles.includes(req.user.role)) {
      return FORBIDDEN(
        res,
        `Access denied. Required role: ${roles.join(" or ")}`
      );
    }
    next();
  };
}

// Shortcut helpers — routes mein clean dikhega
const requireAdmin = requireRole("ADMIN");
const requireFarmer = requireRole("FARMER");
const requireDeliveryBoy = requireRole("DELIVERY_BOY", "ADMIN");
// Admin bhi delivery manage kar sakta hai — isliye dono

// ─────────────────────────────────────────────
// globalErrorHandler
// app.js mein sabse LAST middleware hoga
// Koi bhi unhandled error yahan aayega
// ─────────────────────────────────────────────
function globalErrorHandler(err, req, res, next) {
  logger.error("Unhandled error", err);

  // Prisma unique constraint violation
  if (err.code === "P2002") {
    const field = err.meta?.target?.[0] || "field";
    return res.status(409).json({
      success: false,
      message: `${field} already exists`,
    });
  }

  // Prisma record not found
  if (err.code === "P2025") {
    return res.status(404).json({
      success: false,
      message: "Record not found",
    });
  }

  return SERVER_ERROR(res, "Internal Server Error");
}

// ─────────────────────────────────────────────
// notFoundHandler
// app.js mein globalErrorHandler se pehle lagao
// Koi route match nahi hua toh yahan aayega
// ─────────────────────────────────────────────
function notFoundHandler(req, res) {
  return NOT_FOUND(res, `Route ${req.method} ${req.originalUrl} not found`);
}

module.exports = {
  authenticateJWT,
  requireRole,
  requireAdmin,
  requireFarmer,
  requireDeliveryBoy,
  globalErrorHandler,
  notFoundHandler,
};