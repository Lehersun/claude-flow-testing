import express from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import { apiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
    version: process.env.API_VERSION || 'v1'
  });
});

// API routes
router.use('/auth', authRoutes);
router.use('/users', apiLimiter, userRoutes);

// API documentation endpoint
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Claude Flow API',
    version: process.env.API_VERSION || 'v1',
    endpoints: {
      health: 'GET /api/health',
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        logout: 'POST /api/auth/logout',
        refreshToken: 'POST /api/auth/refresh-token',
        getCurrentUser: 'GET /api/auth/me',
        changePassword: 'POST /api/auth/change-password',
        requestPasswordReset: 'POST /api/auth/password-reset/request',
        resetPassword: 'POST /api/auth/password-reset'
      },
      users: {
        getProfile: 'GET /api/users/profile',
        getUserById: 'GET /api/users/:userId',
        updateProfile: 'PUT /api/users/profile',
        deleteAccount: 'DELETE /api/users/account',
        getAllUsers: 'GET /api/users (admin)',
        updateUserRole: 'PUT /api/users/:userId/role (admin)',
        deactivateUser: 'DELETE /api/users/:userId (admin)'
      }
    }
  });
});

export default router;
