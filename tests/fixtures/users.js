/**
 * Test Fixtures - User Data
 * Reusable test data for user-related tests
 */

const bcrypt = require('bcryptjs');

// Valid user data
const validUsers = [
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'SecurePass123!',
    role: 'user',
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'AnotherPass456!',
    role: 'user',
  },
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'AdminPass789!',
    role: 'admin',
  },
];

// Invalid user data for validation tests
const invalidUsers = [
  {
    description: 'missing name',
    data: {
      email: 'test@example.com',
      password: 'Password123!',
    },
  },
  {
    description: 'invalid email format',
    data: {
      name: 'Test User',
      email: 'invalid-email',
      password: 'Password123!',
    },
  },
  {
    description: 'weak password',
    data: {
      name: 'Test User',
      email: 'test@example.com',
      password: '123',
    },
  },
  {
    description: 'missing email',
    data: {
      name: 'Test User',
      password: 'Password123!',
    },
  },
  {
    description: 'missing password',
    data: {
      name: 'Test User',
      email: 'test@example.com',
    },
  },
];

// Security test payloads
const securityPayloads = {
  sqlInjection: [
    "'; DROP TABLE users; --",
    "' OR '1'='1",
    "admin'--",
    "' UNION SELECT * FROM users--",
  ],
  xss: [
    '<script>alert("XSS")</script>',
    '<img src=x onerror=alert("XSS")>',
    'javascript:alert("XSS")',
    '<svg/onload=alert("XSS")>',
  ],
  nosqlInjection: [
    { $gt: '' },
    { $ne: null },
    { $regex: '.*' },
  ],
};

// Helper to create user with hashed password
async function createHashedUser(userData) {
  const hashedPassword = await bcrypt.hash(userData.password, 10);
  return {
    ...userData,
    password: hashedPassword,
  };
}

module.exports = {
  validUsers,
  invalidUsers,
  securityPayloads,
  createHashedUser,
};
