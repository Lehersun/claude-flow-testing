/**
 * Unit Tests - Authentication Middleware
 * Tests for JWT verification and authentication middleware
 */

const jwt = require('jsonwebtoken');
const authMiddleware = require('../../src/middleware/auth');
const { generateToken, invalidTokens, SECRET } = require('../fixtures/tokens');

describe('Authentication Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      headers: {},
      user: null,
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
  });

  describe('Token Validation', () => {
    it('should accept valid Bearer token', () => {
      const token = generateToken();
      req.headers.authorization = `Bearer ${token}`;

      authMiddleware(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(req.user).toBeDefined();
      expect(req.user.email).toBe('john@example.com');
    });

    it('should reject request without authorization header', () => {
      authMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        error: 'No token provided',
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject malformed token', () => {
      req.headers.authorization = `Bearer ${invalidTokens.malformed}`;

      authMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Invalid token',
      });
    });

    it('should reject expired token', () => {
      req.headers.authorization = `Bearer ${invalidTokens.expired}`;

      authMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Token expired',
      });
    });

    it('should reject token with invalid signature', () => {
      req.headers.authorization = `Bearer ${invalidTokens.invalidSignature}`;

      authMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Invalid token',
      });
    });

    it('should reject token without Bearer prefix', () => {
      const token = generateToken();
      req.headers.authorization = token;

      authMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    it('should handle token in lowercase bearer format', () => {
      const token = generateToken();
      req.headers.authorization = `bearer ${token}`;

      authMiddleware(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(req.user).toBeDefined();
    });
  });

  describe('User Data Extraction', () => {
    it('should extract user ID from token', () => {
      const token = generateToken({ id: 'user123', email: 'test@example.com' });
      req.headers.authorization = `Bearer ${token}`;

      authMiddleware(req, res, next);

      expect(req.user.id).toBe('user123');
    });

    it('should extract user role from token', () => {
      const token = generateToken({ id: 'admin123', email: 'admin@example.com', role: 'admin' });
      req.headers.authorization = `Bearer ${token}`;

      authMiddleware(req, res, next);

      expect(req.user.role).toBe('admin');
    });

    it('should preserve all token claims', () => {
      const payload = {
        id: 'user123',
        email: 'test@example.com',
        role: 'user',
        customClaim: 'customValue',
      };
      const token = generateToken(payload);
      req.headers.authorization = `Bearer ${token}`;

      authMiddleware(req, res, next);

      expect(req.user).toMatchObject(payload);
    });
  });

  describe('Edge Cases', () => {
    it('should handle token with extra whitespace', () => {
      const token = generateToken();
      req.headers.authorization = `  Bearer   ${token}  `;

      authMiddleware(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should reject empty authorization header', () => {
      req.headers.authorization = '';

      authMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it('should reject authorization header with only "Bearer"', () => {
      req.headers.authorization = 'Bearer ';

      authMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });
  });
});
