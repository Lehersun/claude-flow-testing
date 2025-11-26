/**
 * Test Fixtures - JWT Tokens
 * Reusable token data for authentication tests
 */

const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'test-secret-key';

// Valid token payloads
const validPayloads = [
  {
    id: '507f1f77bcf86cd799439011',
    email: 'john@example.com',
    role: 'user',
  },
  {
    id: '507f191e810c19729de860ea',
    email: 'admin@example.com',
    role: 'admin',
  },
];

// Invalid tokens
const invalidTokens = {
  malformed: 'not.a.valid.jwt.token',
  expired: jwt.sign({ id: '123', email: 'test@example.com' }, SECRET, { expiresIn: '-1h' }),
  invalidSignature: jwt.sign({ id: '123', email: 'test@example.com' }, 'wrong-secret'),
  emptyPayload: jwt.sign({}, SECRET),
  missingFields: jwt.sign({ id: '123' }, SECRET),
};

// Generate valid token
function generateToken(payload = validPayloads[0], options = {}) {
  return jwt.sign(payload, SECRET, {
    expiresIn: '1h',
    ...options,
  });
}

// Generate refresh token
function generateRefreshToken(payload = validPayloads[0]) {
  return jwt.sign(payload, SECRET, {
    expiresIn: '7d',
  });
}

// Generate expired token
function generateExpiredToken(payload = validPayloads[0]) {
  return jwt.sign(payload, SECRET, {
    expiresIn: '-1h',
  });
}

module.exports = {
  SECRET,
  validPayloads,
  invalidTokens,
  generateToken,
  generateRefreshToken,
  generateExpiredToken,
};
