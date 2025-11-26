import TokenGenerator from '../utils/tokenGenerator.js';
import ResponseHandler from '../utils/responseHandler.js';
import User from '../models/User.js';
import logger from '../config/logger.js';

/**
 * Middleware to authenticate JWT tokens
 */
export const authenticate = async (req, res, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ResponseHandler.unauthorized(res, 'No token provided');
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const decoded = TokenGenerator.verifyAccessToken(token);

    // Check if user still exists
    const user = await User.findById(decoded.userId);

    if (!user) {
      return ResponseHandler.unauthorized(res, 'User not found');
    }

    // Check if user is active
    if (!user.isActive) {
      return ResponseHandler.forbidden(res, 'Account is deactivated');
    }

    // Check if account is locked
    if (user.isLocked) {
      return ResponseHandler.forbidden(res, 'Account is locked due to multiple failed login attempts');
    }

    // Attach user to request object
    req.user = {
      userId: user._id,
      email: user.email,
      role: user.role,
      username: user.username
    };

    next();
  } catch (error) {
    logger.error('Authentication error:', error);

    if (error.message.includes('expired')) {
      return ResponseHandler.unauthorized(res, 'Token expired');
    }

    return ResponseHandler.unauthorized(res, 'Invalid token');
  }
};

/**
 * Middleware to check user roles
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return ResponseHandler.unauthorized(res, 'Authentication required');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return ResponseHandler.forbidden(res, 'Insufficient permissions');
    }

    next();
  };
};

/**
 * Middleware to check if user owns the resource
 */
export const checkOwnership = (paramName = 'userId') => {
  return (req, res, next) => {
    const resourceUserId = req.params[paramName] || req.body[paramName];

    if (!resourceUserId) {
      return ResponseHandler.error(res, 'Resource user ID not provided', 400);
    }

    // Allow if user is admin or owns the resource
    if (req.user.role === 'admin' || req.user.userId.toString() === resourceUserId.toString()) {
      next();
    } else {
      return ResponseHandler.forbidden(res, 'You do not have permission to access this resource');
    }
  };
};

/**
 * Optional authentication - attaches user if token is valid, but doesn't require it
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7);
    const decoded = TokenGenerator.verifyAccessToken(token);
    const user = await User.findById(decoded.userId);

    if (user && user.isActive && !user.isLocked) {
      req.user = {
        userId: user._id,
        email: user.email,
        role: user.role,
        username: user.username
      };
    }

    next();
  } catch (error) {
    // Silently fail for optional auth
    next();
  }
};

export default { authenticate, authorize, checkOwnership, optionalAuth };
