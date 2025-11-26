/**
 * Unit Tests - JWT Token Generation and Validation
 * Tests for JWT utility functions
 */

const jwt = require('jsonwebtoken');
const { generateAccessToken, generateRefreshToken, verifyToken } = require('../../src/utils/jwt');
const { validPayloads, SECRET } = require('../fixtures/tokens');

describe('JWT Utilities', () => {
  const userPayload = validPayloads[0];

  describe('Access Token Generation', () => {
    it('should generate valid access token', () => {
      const token = generateAccessToken(userPayload);

      expect(token).toBeDefined();
      expect(token).toBeValidJWT();
    });

    it('should include user data in token payload', () => {
      const token = generateAccessToken(userPayload);
      const decoded = jwt.verify(token, SECRET);

      expect(decoded.id).toBe(userPayload.id);
      expect(decoded.email).toBe(userPayload.email);
      expect(decoded.role).toBe(userPayload.role);
    });

    it('should set appropriate expiration time', () => {
      const token = generateAccessToken(userPayload);
      const decoded = jwt.verify(token, SECRET);

      const expirationTime = decoded.exp - decoded.iat;
      expect(expirationTime).toBe(3600); // 1 hour in seconds
    });

    it('should include iat (issued at) claim', () => {
      const before = Math.floor(Date.now() / 1000);
      const token = generateAccessToken(userPayload);
      const after = Math.floor(Date.now() / 1000);
      const decoded = jwt.verify(token, SECRET);

      expect(decoded.iat).toBeGreaterThanOrEqual(before);
      expect(decoded.iat).toBeLessThanOrEqual(after);
    });

    it('should generate different tokens for same payload', () => {
      const token1 = generateAccessToken(userPayload);
      const token2 = generateAccessToken(userPayload);

      // Tokens will be different due to different iat
      expect(token1).not.toBe(token2);
    });
  });

  describe('Refresh Token Generation', () => {
    it('should generate valid refresh token', () => {
      const token = generateRefreshToken(userPayload);

      expect(token).toBeDefined();
      expect(token).toBeValidJWT();
    });

    it('should have longer expiration than access token', () => {
      const accessToken = generateAccessToken(userPayload);
      const refreshToken = generateRefreshToken(userPayload);

      const accessDecoded = jwt.verify(accessToken, SECRET);
      const refreshDecoded = jwt.verify(refreshToken, SECRET);

      const accessExpiration = accessDecoded.exp - accessDecoded.iat;
      const refreshExpiration = refreshDecoded.exp - refreshDecoded.iat;

      expect(refreshExpiration).toBeGreaterThan(accessExpiration);
      expect(refreshExpiration).toBe(604800); // 7 days in seconds
    });

    it('should include same user data as access token', () => {
      const refreshToken = generateRefreshToken(userPayload);
      const decoded = jwt.verify(refreshToken, SECRET);

      expect(decoded.id).toBe(userPayload.id);
      expect(decoded.email).toBe(userPayload.email);
    });
  });

  describe('Token Verification', () => {
    it('should verify valid token successfully', () => {
      const token = generateAccessToken(userPayload);
      const result = verifyToken(token);

      expect(result.valid).toBe(true);
      expect(result.payload).toBeDefined();
      expect(result.payload.id).toBe(userPayload.id);
    });

    it('should reject expired token', () => {
      const expiredToken = jwt.sign(userPayload, SECRET, { expiresIn: '-1h' });
      const result = verifyToken(expiredToken);

      expect(result.valid).toBe(false);
      expect(result.error).toBe('Token expired');
    });

    it('should reject token with invalid signature', () => {
      const invalidToken = jwt.sign(userPayload, 'wrong-secret');
      const result = verifyToken(invalidToken);

      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid token');
    });

    it('should reject malformed token', () => {
      const result = verifyToken('not.a.valid.token');

      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject empty token', () => {
      const result = verifyToken('');

      expect(result.valid).toBe(false);
    });

    it('should reject null token', () => {
      const result = verifyToken(null);

      expect(result.valid).toBe(false);
    });
  });

  describe('Token Security', () => {
    it('should not be vulnerable to algorithm substitution', () => {
      // Try to create token with 'none' algorithm
      const maliciousToken = jwt.sign(userPayload, '', { algorithm: 'none' });
      const result = verifyToken(maliciousToken);

      expect(result.valid).toBe(false);
    });

    it('should enforce HS256 algorithm', () => {
      const token = generateAccessToken(userPayload);
      const decoded = jwt.decode(token, { complete: true });

      expect(decoded.header.alg).toBe('HS256');
    });

    it('should not expose secret in token', () => {
      const token = generateAccessToken(userPayload);

      expect(token).not.toContain(SECRET);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty payload object', () => {
      const token = generateAccessToken({});
      const decoded = jwt.verify(token, SECRET);

      expect(decoded).toBeDefined();
      expect(decoded.iat).toBeDefined();
      expect(decoded.exp).toBeDefined();
    });

    it('should handle payload with special characters', () => {
      const specialPayload = {
        id: 'user-123',
        email: 'user+test@example.com',
        name: "O'Brien",
      };
      const token = generateAccessToken(specialPayload);
      const decoded = jwt.verify(token, SECRET);

      expect(decoded.email).toBe(specialPayload.email);
      expect(decoded.name).toBe(specialPayload.name);
    });

    it('should handle large payload', () => {
      const largePayload = {
        ...userPayload,
        metadata: Array(100).fill('x').join(''),
        permissions: Array(50).fill('read').map((p, i) => `${p}:${i}`),
      };
      const token = generateAccessToken(largePayload);

      expect(token).toBeDefined();
      expect(token).toBeValidJWT();
    });
  });
});
