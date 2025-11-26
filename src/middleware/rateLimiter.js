import rateLimit from 'express-rate-limit';
import ResponseHandler from '../utils/responseHandler.js';

/**
 * General API rate limiter
 */
export const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    ResponseHandler.tooManyRequests(res, 'Too many requests, please try again later');
  },
  skip: (req) => {
    // Skip rate limiting for admin users
    return req.user?.role === 'admin';
  }
});

/**
 * Strict rate limiter for authentication endpoints
 */
export const authLimiter = rateLimit({
  windowMs: parseInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.AUTH_RATE_LIMIT_MAX_REQUESTS) || 5,
  message: 'Too many authentication attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
  handler: (req, res) => {
    ResponseHandler.tooManyRequests(
      res,
      'Too many login attempts, please try again later'
    );
  }
});

/**
 * Rate limiter for password reset
 */
export const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  message: 'Too many password reset attempts',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    ResponseHandler.tooManyRequests(
      res,
      'Too many password reset attempts, please try again in an hour'
    );
  }
});

/**
 * Rate limiter for email verification
 */
export const emailVerificationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: 'Too many email verification attempts',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    ResponseHandler.tooManyRequests(
      res,
      'Too many verification email requests, please try again later'
    );
  }
});

export default {
  apiLimiter,
  authLimiter,
  passwordResetLimiter,
  emailVerificationLimiter
};
