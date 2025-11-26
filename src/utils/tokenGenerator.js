import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import jwtConfig from '../config/jwt.js';

class TokenGenerator {
  /**
   * Generate access token
   */
  static generateAccessToken(payload) {
    return jwt.sign(
      {
        ...payload,
        type: jwtConfig.tokenTypes.ACCESS
      },
      jwtConfig.secret,
      {
        expiresIn: jwtConfig.expiresIn,
        algorithm: jwtConfig.algorithm
      }
    );
  }

  /**
   * Generate refresh token
   */
  static generateRefreshToken(payload) {
    return jwt.sign(
      {
        ...payload,
        type: jwtConfig.tokenTypes.REFRESH
      },
      jwtConfig.refreshSecret,
      {
        expiresIn: jwtConfig.refreshExpiresIn,
        algorithm: jwtConfig.algorithm
      }
    );
  }

  /**
   * Generate token pair (access + refresh)
   */
  static generateTokenPair(userId, email, role) {
    const payload = {
      userId,
      email,
      role
    };

    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
      expiresIn: jwtConfig.expiresIn
    };
  }

  /**
   * Verify access token
   */
  static verifyAccessToken(token) {
    try {
      const decoded = jwt.verify(token, jwtConfig.secret);

      if (decoded.type !== jwtConfig.tokenTypes.ACCESS) {
        throw new Error('Invalid token type');
      }

      return decoded;
    } catch (error) {
      throw new Error('Invalid or expired access token');
    }
  }

  /**
   * Verify refresh token
   */
  static verifyRefreshToken(token) {
    try {
      const decoded = jwt.verify(token, jwtConfig.refreshSecret);

      if (decoded.type !== jwtConfig.tokenTypes.REFRESH) {
        throw new Error('Invalid token type');
      }

      return decoded;
    } catch (error) {
      throw new Error('Invalid or expired refresh token');
    }
  }

  /**
   * Generate password reset token
   */
  static generatePasswordResetToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Generate email verification token
   */
  static generateEmailVerificationToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Decode token without verification (for debugging)
   */
  static decodeToken(token) {
    return jwt.decode(token);
  }

  /**
   * Get token expiration time in milliseconds
   */
  static getTokenExpirationMs(tokenType = 'access') {
    const expiresIn = tokenType === 'refresh'
      ? jwtConfig.refreshExpiresIn
      : jwtConfig.expiresIn;

    // Convert time string to milliseconds
    const match = expiresIn.match(/^(\d+)([smhd])$/);
    if (!match) return 900000; // Default 15 minutes

    const value = parseInt(match[1]);
    const unit = match[2];

    const multipliers = {
      's': 1000,
      'm': 60 * 1000,
      'h': 60 * 60 * 1000,
      'd': 24 * 60 * 60 * 1000
    };

    return value * multipliers[unit];
  }
}

export default TokenGenerator;
