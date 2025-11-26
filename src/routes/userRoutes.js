import express from 'express';
import { body, param } from 'express-validator';
import userController from '../controllers/userController.js';
import { authenticate, authorize, checkOwnership } from '../middleware/auth.js';
import { validate, validateObjectId, validatePagination } from '../middleware/validation.js';

const router = express.Router();

/**
 * Validation rules
 */
const updateProfileValidation = [
  body('firstName')
    .optional()
    .isLength({ max: 50 })
    .withMessage('First name cannot exceed 50 characters'),
  body('lastName')
    .optional()
    .isLength({ max: 50 })
    .withMessage('Last name cannot exceed 50 characters'),
  body('username')
    .optional()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be 3-30 characters')
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Username can only contain letters, numbers, underscores and hyphens')
];

const updateRoleValidation = [
  param('userId')
    .notEmpty()
    .withMessage('User ID is required'),
  body('role')
    .isIn(['user', 'admin', 'moderator'])
    .withMessage('Invalid role')
];

/**
 * Routes
 */

// Get own profile
router.get('/profile', authenticate, userController.getProfile);

// Get user profile by ID (own or admin)
router.get('/:userId', authenticate, validateObjectId('userId'), checkOwnership('userId'), userController.getProfile);

// Update own profile
router.put('/profile', authenticate, updateProfileValidation, validate, userController.updateProfile);

// Delete own account
router.delete('/account', authenticate, userController.deleteAccount);

// Admin only routes
router.get('/', authenticate, authorize('admin'), validatePagination, userController.getAllUsers);
router.put('/:userId/role', authenticate, authorize('admin'), validateObjectId('userId'), updateRoleValidation, validate, userController.updateUserRole);
router.delete('/:userId', authenticate, authorize('admin'), validateObjectId('userId'), userController.deactivateUser);

export default router;
