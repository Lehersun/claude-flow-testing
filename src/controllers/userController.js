import User from '../models/User.js';
import ResponseHandler from '../utils/responseHandler.js';
import logger from '../config/logger.js';

class UserController {
  /**
   * Get user profile
   */
  async getProfile(req, res) {
    try {
      const userId = req.params.userId || req.user.userId;

      const user = await User.findById(userId);

      if (!user) {
        return ResponseHandler.notFound(res, 'User not found');
      }

      return ResponseHandler.success(res, user.toJSON(), 'Profile retrieved');

    } catch (error) {
      logger.error('Get profile error:', error);
      return ResponseHandler.error(res, 'Failed to retrieve profile', 500);
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(req, res) {
    try {
      const userId = req.user.userId;
      const { firstName, lastName, username } = req.body;

      const user = await User.findById(userId);

      if (!user) {
        return ResponseHandler.notFound(res, 'User not found');
      }

      // Check if username is being changed and is unique
      if (username && username !== user.username) {
        const existingUser = await User.findOne({ username });
        if (existingUser) {
          return ResponseHandler.conflict(res, 'Username already taken');
        }
        user.username = username;
      }

      // Update allowed fields
      if (firstName !== undefined) user.firstName = firstName;
      if (lastName !== undefined) user.lastName = lastName;

      await user.save();

      logger.info(`Profile updated for user: ${user.email}`);

      return ResponseHandler.success(res, user.toJSON(), 'Profile updated');

    } catch (error) {
      logger.error('Update profile error:', error);
      return ResponseHandler.error(res, 'Failed to update profile', 500);
    }
  }

  /**
   * Delete user account
   */
  async deleteAccount(req, res) {
    try {
      const userId = req.user.userId;

      const user = await User.findById(userId);

      if (!user) {
        return ResponseHandler.notFound(res, 'User not found');
      }

      // Soft delete by deactivating
      user.isActive = false;
      await user.save();

      logger.info(`Account deleted for user: ${user.email}`);

      return ResponseHandler.success(res, null, 'Account deleted successfully');

    } catch (error) {
      logger.error('Delete account error:', error);
      return ResponseHandler.error(res, 'Failed to delete account', 500);
    }
  }

  /**
   * Get all users (Admin only)
   */
  async getAllUsers(req, res) {
    try {
      const { page, limit, skip } = req.pagination;
      const { search, role, isActive } = req.query;

      // Build query
      const query = {};

      if (search) {
        query.$or = [
          { email: { $regex: search, $options: 'i' } },
          { username: { $regex: search, $options: 'i' } },
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } }
        ];
      }

      if (role) {
        query.role = role;
      }

      if (isActive !== undefined) {
        query.isActive = isActive === 'true';
      }

      // Execute query with pagination
      const [users, total] = await Promise.all([
        User.find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        User.countDocuments(query)
      ]);

      return ResponseHandler.paginated(
        res,
        users,
        { page, limit, total },
        'Users retrieved'
      );

    } catch (error) {
      logger.error('Get all users error:', error);
      return ResponseHandler.error(res, 'Failed to retrieve users', 500);
    }
  }

  /**
   * Update user role (Admin only)
   */
  async updateUserRole(req, res) {
    try {
      const { userId } = req.params;
      const { role } = req.body;

      const user = await User.findById(userId);

      if (!user) {
        return ResponseHandler.notFound(res, 'User not found');
      }

      user.role = role;
      await user.save();

      logger.info(`Role updated for user ${user.email} to ${role}`);

      return ResponseHandler.success(res, user.toJSON(), 'User role updated');

    } catch (error) {
      logger.error('Update user role error:', error);
      return ResponseHandler.error(res, 'Failed to update user role', 500);
    }
  }

  /**
   * Deactivate user (Admin only)
   */
  async deactivateUser(req, res) {
    try {
      const { userId } = req.params;

      const user = await User.findById(userId);

      if (!user) {
        return ResponseHandler.notFound(res, 'User not found');
      }

      user.isActive = false;
      await user.save();

      logger.info(`User deactivated: ${user.email}`);

      return ResponseHandler.success(res, null, 'User deactivated');

    } catch (error) {
      logger.error('Deactivate user error:', error);
      return ResponseHandler.error(res, 'Failed to deactivate user', 500);
    }
  }
}

export default new UserController();
