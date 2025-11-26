import User from '../models/User.js';
import TokenGenerator from '../utils/tokenGenerator.js';
import ResponseHandler from '../utils/responseHandler.js';
import logger from '../config/logger.js';

class AuthController {
  /**
   * Register new user
   */
  async register(req, res) {
    try {
      const { email, password, username, firstName, lastName } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({
        $or: [{ email }, { username }]
      });

      if (existingUser) {
        if (existingUser.email === email) {
          return ResponseHandler.conflict(res, 'Email already registered');
        }
        return ResponseHandler.conflict(res, 'Username already taken');
      }

      // Create new user
      const user = new User({
        email,
        password,
        username,
        firstName,
        lastName
      });

      await user.save();

      // Generate tokens
      const tokens = TokenGenerator.generateTokenPair(
        user._id,
        user.email,
        user.role
      );

      // Save refresh token
      const refreshExpiresMs = TokenGenerator.getTokenExpirationMs('refresh');
      await user.addRefreshToken(tokens.refreshToken, refreshExpiresMs);

      logger.info(`New user registered: ${user.email}`);

      return ResponseHandler.created(res, {
        user: user.toJSON(),
        tokens
      }, 'User registered successfully');

    } catch (error) {
      logger.error('Registration error:', error);
      return ResponseHandler.error(res, 'Registration failed', 500);
    }
  }

  /**
   * User login
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Find user and include password field
      const user = await User.findOne({ email }).select('+password');

      if (!user) {
        return ResponseHandler.unauthorized(res, 'Invalid credentials');
      }

      // Check if account is locked
      if (user.isLocked) {
        const lockTimeRemaining = Math.ceil((user.lockUntil - Date.now()) / 60000);
        return ResponseHandler.forbidden(
          res,
          `Account locked. Try again in ${lockTimeRemaining} minutes`
        );
      }

      // Check if account is active
      if (!user.isActive) {
        return ResponseHandler.forbidden(res, 'Account is deactivated');
      }

      // Verify password
      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        await user.incLoginAttempts();
        return ResponseHandler.unauthorized(res, 'Invalid credentials');
      }

      // Reset login attempts on successful login
      if (user.loginAttempts > 0) {
        await user.resetLoginAttempts();
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      // Generate tokens
      const tokens = TokenGenerator.generateTokenPair(
        user._id,
        user.email,
        user.role
      );

      // Save refresh token
      const refreshExpiresMs = TokenGenerator.getTokenExpirationMs('refresh');
      await user.addRefreshToken(tokens.refreshToken, refreshExpiresMs);

      logger.info(`User logged in: ${user.email}`);

      return ResponseHandler.success(res, {
        user: user.toJSON(),
        tokens
      }, 'Login successful');

    } catch (error) {
      logger.error('Login error:', error);
      return ResponseHandler.error(res, 'Login failed', 500);
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return ResponseHandler.error(res, 'Refresh token required', 400);
      }

      // Verify refresh token
      const decoded = TokenGenerator.verifyRefreshToken(refreshToken);

      // Find user
      const user = await User.findById(decoded.userId);

      if (!user) {
        return ResponseHandler.unauthorized(res, 'User not found');
      }

      // Check if refresh token is valid
      if (!user.hasValidRefreshToken(refreshToken)) {
        return ResponseHandler.unauthorized(res, 'Invalid refresh token');
      }

      // Generate new token pair
      const tokens = TokenGenerator.generateTokenPair(
        user._id,
        user.email,
        user.role
      );

      // Remove old refresh token and add new one
      await user.removeRefreshToken(refreshToken);
      const refreshExpiresMs = TokenGenerator.getTokenExpirationMs('refresh');
      await user.addRefreshToken(tokens.refreshToken, refreshExpiresMs);

      logger.info(`Token refreshed for user: ${user.email}`);

      return ResponseHandler.success(res, { tokens }, 'Token refreshed');

    } catch (error) {
      logger.error('Token refresh error:', error);
      return ResponseHandler.unauthorized(res, 'Invalid or expired refresh token');
    }
  }

  /**
   * User logout
   */
  async logout(req, res) {
    try {
      const { refreshToken } = req.body;
      const userId = req.user.userId;

      const user = await User.findById(userId);

      if (!user) {
        return ResponseHandler.notFound(res, 'User not found');
      }

      // Remove refresh token if provided
      if (refreshToken) {
        await user.removeRefreshToken(refreshToken);
      }

      logger.info(`User logged out: ${user.email}`);

      return ResponseHandler.success(res, null, 'Logout successful');

    } catch (error) {
      logger.error('Logout error:', error);
      return ResponseHandler.error(res, 'Logout failed', 500);
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(req, res) {
    try {
      const { email } = req.body;

      const user = await User.findOne({ email });

      // Don't reveal if user exists
      if (!user) {
        return ResponseHandler.success(
          res,
          null,
          'If the email exists, a password reset link has been sent'
        );
      }

      // Generate reset token
      const resetToken = TokenGenerator.generatePasswordResetToken();
      user.passwordResetToken = resetToken;
      user.passwordResetExpires = Date.now() + 3600000; // 1 hour

      await user.save();

      // TODO: Send email with reset link
      // const resetUrl = `${process.env.APP_URL}/reset-password/${resetToken}`;
      // await sendPasswordResetEmail(user.email, resetUrl);

      logger.info(`Password reset requested for: ${user.email}`);

      return ResponseHandler.success(
        res,
        { resetToken }, // Remove in production
        'Password reset link sent to email'
      );

    } catch (error) {
      logger.error('Password reset request error:', error);
      return ResponseHandler.error(res, 'Password reset request failed', 500);
    }
  }

  /**
   * Reset password
   */
  async resetPassword(req, res) {
    try {
      const { token, newPassword } = req.body;

      const user = await User.findOne({
        passwordResetToken: token,
        passwordResetExpires: { $gt: Date.now() }
      });

      if (!user) {
        return ResponseHandler.error(res, 'Invalid or expired reset token', 400);
      }

      // Update password
      user.password = newPassword;
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      user.refreshTokens = []; // Invalidate all refresh tokens

      await user.save();

      logger.info(`Password reset successful for: ${user.email}`);

      return ResponseHandler.success(res, null, 'Password reset successful');

    } catch (error) {
      logger.error('Password reset error:', error);
      return ResponseHandler.error(res, 'Password reset failed', 500);
    }
  }

  /**
   * Change password (authenticated user)
   */
  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.userId;

      const user = await User.findById(userId).select('+password');

      if (!user) {
        return ResponseHandler.notFound(res, 'User not found');
      }

      // Verify current password
      const isPasswordValid = await user.comparePassword(currentPassword);

      if (!isPasswordValid) {
        return ResponseHandler.unauthorized(res, 'Current password is incorrect');
      }

      // Update password
      user.password = newPassword;
      user.refreshTokens = []; // Invalidate all refresh tokens

      await user.save();

      logger.info(`Password changed for user: ${user.email}`);

      return ResponseHandler.success(res, null, 'Password changed successfully');

    } catch (error) {
      logger.error('Password change error:', error);
      return ResponseHandler.error(res, 'Password change failed', 500);
    }
  }

  /**
   * Get current user
   */
  async getCurrentUser(req, res) {
    try {
      const userId = req.user.userId;

      const user = await User.findById(userId);

      if (!user) {
        return ResponseHandler.notFound(res, 'User not found');
      }

      return ResponseHandler.success(res, user.toJSON(), 'User retrieved');

    } catch (error) {
      logger.error('Get current user error:', error);
      return ResponseHandler.error(res, 'Failed to retrieve user', 500);
    }
  }
}

export default new AuthController();
