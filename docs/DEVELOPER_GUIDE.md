# Developer Guide

This guide provides comprehensive information for developers working on the REST API project, including architecture, code organization, development workflows, and best practices.

---

## Table of Contents

1. [Project Architecture](#project-architecture)
2. [Project Structure](#project-structure)
3. [Technology Stack](#technology-stack)
4. [Development Setup](#development-setup)
5. [Code Organization](#code-organization)
6. [Adding New Features](#adding-new-features)
7. [Middleware System](#middleware-system)
8. [Database Management](#database-management)
9. [Testing Strategy](#testing-strategy)
10. [Error Handling](#error-handling)
11. [Logging](#logging)
12. [Code Style Guide](#code-style-guide)
13. [Performance Optimization](#performance-optimization)
14. [Deployment](#deployment)

---

## Project Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Client Layer                         │
│  (Web Browser, Mobile App, External Services)           │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ HTTP/HTTPS
                     │
┌────────────────────┴────────────────────────────────────┐
│                   API Gateway                            │
│  (CORS, Rate Limiting, Request Validation)              │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────┴────────────────────────────────────┐
│                 Express.js Server                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Route Handlers                       │  │
│  │  /api/auth/* │ /api/users/* │ /api/resources/*   │  │
│  └────────┬──────────────┬───────────────┬───────────┘  │
│           │              │               │              │
│  ┌────────┴──────┐  ┌───┴──────┐  ┌────┴──────────┐   │
│  │ Controllers   │  │Middleware│  │   Validators   │   │
│  └────────┬──────┘  └──────────┘  └────────────────┘   │
│           │                                              │
│  ┌────────┴──────────────────────────────────────────┐  │
│  │              Business Logic Layer                 │  │
│  │   (Services, Utilities, Business Rules)           │  │
│  └────────┬──────────────────────────────────────────┘  │
│           │                                              │
│  ┌────────┴──────────────────────────────────────────┐  │
│  │             Data Access Layer                     │  │
│  │   (Models, Database Queries, ORM/Query Builder)   │  │
│  └────────┬──────────────────────────────────────────┘  │
└───────────┼──────────────────────────────────────────────┘
            │
┌───────────┴──────────────────────────────────────────────┐
│                  Database Layer                           │
│            (PostgreSQL / SQLite)                          │
└───────────────────────────────────────────────────────────┘
```

### Request Flow

```
Incoming Request
     │
     ├─> 1. CORS Middleware
     │
     ├─> 2. Helmet (Security Headers)
     │
     ├─> 3. Body Parser
     │
     ├─> 4. Rate Limiter
     │
     ├─> 5. Route Matching
     │
     ├─> 6. Request Validation
     │
     ├─> 7. Authentication Middleware (if protected)
     │
     ├─> 8. Controller Logic
     │
     ├─> 9. Business Logic / Services
     │
     ├─> 10. Database Operations
     │
     ├─> 11. Response Formatting
     │
     └─> 12. Error Handler (if error occurs)
```

---

## Project Structure

```
project-root/
├── src/
│   ├── config/                 # Configuration files
│   │   ├── database.js         # Database configuration
│   │   ├── jwt.js              # JWT configuration
│   │   └── logger.js           # Logger configuration
│   │
│   ├── controllers/            # Request handlers
│   │   ├── authController.js   # Authentication logic
│   │   ├── userController.js   # User management logic
│   │   └── resourceController.js # Resource CRUD logic
│   │
│   ├── middleware/             # Express middleware
│   │   ├── auth.js             # JWT authentication
│   │   ├── validate.js         # Request validation
│   │   ├── errorHandler.js     # Global error handling
│   │   ├── rateLimiter.js      # Rate limiting
│   │   └── logger.js           # Request logging
│   │
│   ├── models/                 # Database models
│   │   ├── User.js             # User model
│   │   ├── Token.js            # Token model
│   │   └── Resource.js         # Resource model
│   │
│   ├── routes/                 # API routes
│   │   ├── index.js            # Route aggregator
│   │   ├── auth.js             # Auth routes
│   │   ├── users.js            # User routes
│   │   └── resources.js        # Resource routes
│   │
│   ├── services/               # Business logic
│   │   ├── authService.js      # Auth business logic
│   │   ├── userService.js      # User business logic
│   │   └── tokenService.js     # Token management
│   │
│   ├── utils/                  # Utility functions
│   │   ├── jwt.js              # JWT helpers
│   │   ├── validation.js       # Validation helpers
│   │   ├── hash.js             # Password hashing
│   │   └── errors.js           # Custom error classes
│   │
│   ├── db/                     # Database related
│   │   ├── migrations/         # Database migrations
│   │   └── seeds/              # Seed data
│   │
│   └── server.js               # Application entry point
│
├── tests/                      # Test files
│   ├── unit/                   # Unit tests
│   │   ├── controllers/
│   │   ├── services/
│   │   └── utils/
│   ├── integration/            # Integration tests
│   │   └── api/
│   └── fixtures/               # Test data
│
├── docs/                       # Documentation
│   ├── API.md
│   ├── AUTHENTICATION.md
│   ├── GETTING_STARTED.md
│   ├── DEVELOPER_GUIDE.md
│   └── openapi.yaml
│
├── scripts/                    # Utility scripts
│   ├── migrate.js
│   └── seed.js
│
├── .env                        # Environment variables
├── .env.example                # Example environment file
├── .gitignore
├── package.json
└── README.md
```

---

## Technology Stack

### Core Technologies

- **Node.js** (v18+) - Runtime environment
- **Express.js** (v4.x) - Web framework
- **PostgreSQL** (v14+) - Primary database (production)
- **SQLite** (v3) - Development database

### Key Dependencies

```json
{
  "dependencies": {
    "express": "^4.18.0",          // Web framework
    "pg": "^8.11.0",                // PostgreSQL client
    "bcrypt": "^5.1.0",             // Password hashing
    "jsonwebtoken": "^9.0.0",       // JWT implementation
    "express-validator": "^7.0.0",  // Request validation
    "express-rate-limit": "^7.0.0", // Rate limiting
    "helmet": "^7.0.0",             // Security headers
    "cors": "^2.8.5",               // CORS handling
    "dotenv": "^16.0.0",            // Environment variables
    "winston": "^3.10.0",           // Logging
    "uuid": "^9.0.0"                // UUID generation
  },
  "devDependencies": {
    "jest": "^29.0.0",              // Testing framework
    "supertest": "^6.3.0",          // API testing
    "eslint": "^8.50.0",            // Linting
    "prettier": "^3.0.0",           // Code formatting
    "nodemon": "^3.0.0"             // Auto-restart
  }
}
```

---

## Development Setup

### Initial Setup

```bash
# 1. Clone repository
git clone <repository-url>
cd project

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.example .env
# Edit .env with your configuration

# 4. Setup database
npm run migrate

# 5. Seed data (optional)
npm run seed

# 6. Start development server
npm run dev
```

### Development Commands

```bash
# Development server (auto-reload)
npm run dev

# Run tests
npm test
npm run test:watch
npm run test:coverage

# Linting
npm run lint
npm run lint:fix

# Formatting
npm run format

# Database
npm run migrate
npm run migrate:rollback
npm run seed

# Build (if using TypeScript)
npm run build

# Production
npm start
```

---

## Code Organization

### Controllers

Controllers handle HTTP requests and responses. They should:
- Be thin and delegate business logic to services
- Handle request/response formatting
- Not contain business logic

**Example: authController.js**
```javascript
const authService = require('../services/authService');
const { validationResult } = require('express-validator');

/**
 * Register a new user
 * @route POST /api/auth/register
 */
exports.register = async (req, res, next) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: errors.array()
        }
      });
    }

    // Delegate to service
    const { user, token } = await authService.register(req.body);

    // Send response
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: { user, token }
    });
  } catch (error) {
    next(error);
  }
};
```

### Services

Services contain business logic. They should:
- Be independent of HTTP layer
- Be testable in isolation
- Handle complex operations

**Example: authService.js**
```javascript
const User = require('../models/User');
const { hashPassword, comparePassword } = require('../utils/hash');
const { generateToken } = require('../utils/jwt');

/**
 * Register a new user
 */
exports.register = async ({ username, email, password }) => {
  // Check if user exists
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    throw new Error('Email already registered');
  }

  // Hash password
  const hashedPassword = await hashPassword(password);

  // Create user
  const user = await User.create({
    username,
    email,
    password: hashedPassword
  });

  // Generate token
  const token = generateToken({ userId: user.id, email: user.email });

  return { user, token };
};
```

### Models

Models represent database entities. They should:
- Define data structure
- Provide CRUD operations
- Handle database queries

**Example: User.js**
```javascript
const db = require('../config/database');

class User {
  /**
   * Find user by email
   */
  static async findByEmail(email) {
    const result = await db.query(
      'SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL',
      [email]
    );
    return result.rows[0];
  }

  /**
   * Create new user
   */
  static async create({ username, email, password }) {
    const result = await db.query(
      `INSERT INTO users (username, email, password, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW())
       RETURNING id, username, email, created_at`,
      [username, email, password]
    );
    return result.rows[0];
  }

  /**
   * Update user
   */
  static async update(id, data) {
    const fields = Object.keys(data);
    const values = Object.values(data);

    const setClause = fields
      .map((field, index) => `${field} = $${index + 1}`)
      .join(', ');

    const result = await db.query(
      `UPDATE users
       SET ${setClause}, updated_at = NOW()
       WHERE id = $${fields.length + 1}
       RETURNING id, username, email, updated_at`,
      [...values, id]
    );
    return result.rows[0];
  }

  /**
   * Soft delete user
   */
  static async delete(id) {
    await db.query(
      'UPDATE users SET deleted_at = NOW() WHERE id = $1',
      [id]
    );
  }
}

module.exports = User;
```

### Middleware

Middleware intercepts requests. Common use cases:
- Authentication
- Validation
- Logging
- Error handling

**Example: auth.js**
```javascript
const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');

/**
 * Verify JWT token and attach user to request
 */
exports.authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'No token provided'
        }
      });
    }

    const token = authHeader.substring(7);

    // Verify token
    const decoded = verifyToken(token);

    // Get user
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid token'
        }
      });
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Token has expired'
        }
      });
    }

    res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid token'
      }
    });
  }
};
```

---

## Adding New Features

### Step 1: Create Model

```javascript
// src/models/Post.js
class Post {
  static async create({ title, content, userId }) {
    const result = await db.query(
      `INSERT INTO posts (title, content, user_id, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING *`,
      [title, content, userId]
    );
    return result.rows[0];
  }

  static async findById(id) {
    const result = await db.query(
      'SELECT * FROM posts WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }
}

module.exports = Post;
```

### Step 2: Create Service

```javascript
// src/services/postService.js
const Post = require('../models/Post');

exports.createPost = async (userId, { title, content }) => {
  return await Post.create({ title, content, userId });
};

exports.getPost = async (postId) => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new Error('Post not found');
  }
  return post;
};
```

### Step 3: Create Controller

```javascript
// src/controllers/postController.js
const postService = require('../services/postService');

exports.createPost = async (req, res, next) => {
  try {
    const post = await postService.createPost(req.user.id, req.body);
    res.status(201).json({
      success: true,
      data: { post }
    });
  } catch (error) {
    next(error);
  }
};

exports.getPost = async (req, res, next) => {
  try {
    const post = await postService.getPost(req.params.id);
    res.json({
      success: true,
      data: { post }
    });
  } catch (error) {
    next(error);
  }
};
```

### Step 4: Create Routes

```javascript
// src/routes/posts.js
const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { authenticate } = require('../middleware/auth');
const { body } = require('express-validator');

// Create post
router.post('/',
  authenticate,
  [
    body('title').notEmpty().isLength({ max: 200 }),
    body('content').notEmpty()
  ],
  postController.createPost
);

// Get post
router.get('/:id',
  authenticate,
  postController.getPost
);

module.exports = router;
```

### Step 5: Register Routes

```javascript
// src/routes/index.js
const postRoutes = require('./posts');

app.use('/api/posts', postRoutes);
```

### Step 6: Create Migration

```javascript
// src/db/migrations/003_create_posts_table.js
exports.up = async (db) => {
  await db.query(`
    CREATE TABLE posts (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      title VARCHAR(200) NOT NULL,
      content TEXT NOT NULL,
      user_id UUID NOT NULL REFERENCES users(id),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP
    )
  `);
};

exports.down = async (db) => {
  await db.query('DROP TABLE IF EXISTS posts');
};
```

### Step 7: Write Tests

```javascript
// tests/integration/api/posts.test.js
const request = require('supertest');
const app = require('../../../src/server');

describe('POST /api/posts', () => {
  let token;

  beforeAll(async () => {
    // Register and login to get token
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@test.com', password: 'Test123!' });
    token = res.body.data.token;
  });

  it('should create a new post', async () => {
    const res = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Test Post',
        content: 'This is a test post'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.post).toHaveProperty('id');
  });
});
```

---

## Middleware System

### Execution Order

Middleware executes in the order it's registered:

```javascript
// src/server.js
const express = require('express');
const app = express();

// 1. Security
app.use(helmet());

// 2. CORS
app.use(cors());

// 3. Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 4. Logging
app.use(requestLogger);

// 5. Routes
app.use('/api', routes);

// 6. Error handling (must be last)
app.use(errorHandler);
```

### Custom Middleware

```javascript
// src/middleware/requestId.js
const { v4: uuidv4 } = require('uuid');

/**
 * Add unique request ID to each request
 */
module.exports = (req, res, next) => {
  req.id = uuidv4();
  res.setHeader('X-Request-ID', req.id);
  next();
};
```

### Route-Specific Middleware

```javascript
router.get('/protected',
  authenticate,           // Check auth
  checkPermission('read'), // Check permission
  rateLimit,             // Rate limit
  controller.handler     // Handler
);
```

---

## Database Management

### Migrations

Create migration:

```bash
npm run migrate:create add_email_verification
```

Migration file:

```javascript
// src/db/migrations/004_add_email_verification.js
exports.up = async (db) => {
  await db.query(`
    ALTER TABLE users
    ADD COLUMN email_verified BOOLEAN DEFAULT FALSE,
    ADD COLUMN verification_token VARCHAR(255),
    ADD COLUMN verification_expires TIMESTAMP
  `);
};

exports.down = async (db) => {
  await db.query(`
    ALTER TABLE users
    DROP COLUMN email_verified,
    DROP COLUMN verification_token,
    DROP COLUMN verification_expires
  `);
};
```

Run migrations:

```bash
npm run migrate        # Run pending migrations
npm run migrate:status # Check migration status
npm run migrate:rollback # Rollback last migration
```

### Seeding

```javascript
// src/db/seeds/001_users.js
const { hashPassword } = require('../../utils/hash');

exports.seed = async (db) => {
  const password = await hashPassword('Test123!');

  await db.query(`
    INSERT INTO users (username, email, password, created_at)
    VALUES
      ('admin', 'admin@example.com', $1, NOW()),
      ('user1', 'user1@example.com', $1, NOW()),
      ('user2', 'user2@example.com', $1, NOW())
  `, [password]);
};
```

Run seeds:

```bash
npm run seed
```

---

## Testing Strategy

### Unit Tests

Test individual functions in isolation:

```javascript
// tests/unit/utils/jwt.test.js
const { generateToken, verifyToken } = require('../../../src/utils/jwt');

describe('JWT Utils', () => {
  describe('generateToken', () => {
    it('should generate a valid token', () => {
      const payload = { userId: '123', email: 'test@test.com' };
      const token = generateToken(payload);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
    });
  });

  describe('verifyToken', () => {
    it('should verify a valid token', () => {
      const payload = { userId: '123', email: 'test@test.com' };
      const token = generateToken(payload);
      const decoded = verifyToken(token);

      expect(decoded.userId).toBe(payload.userId);
      expect(decoded.email).toBe(payload.email);
    });

    it('should throw error for invalid token', () => {
      expect(() => verifyToken('invalid-token')).toThrow();
    });
  });
});
```

### Integration Tests

Test API endpoints:

```javascript
// tests/integration/api/auth.test.js
const request = require('supertest');
const app = require('../../../src/server');
const db = require('../../../src/config/database');

describe('Authentication API', () => {
  beforeAll(async () => {
    // Setup database
    await db.migrate();
  });

  afterAll(async () => {
    // Cleanup
    await db.close();
  });

  beforeEach(async () => {
    // Clear users table
    await db.query('DELETE FROM users');
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'Test123!'
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toHaveProperty('id');
      expect(res.body.data).toHaveProperty('token');
    });

    it('should return 400 for invalid email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          email: 'invalid-email',
          password: 'Test123!'
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});
```

### Test Coverage

```bash
# Run tests with coverage
npm run test:coverage

# View coverage report
open coverage/lcov-report/index.html
```

Target coverage:
- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 80%
- **Lines**: > 80%

---

## Error Handling

### Custom Error Classes

```javascript
// src/utils/errors.js
class AppError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message, details = []) {
    super(message, 400, 'VALIDATION_ERROR');
    this.details = details;
  }
}

class AuthenticationError extends AppError {
  constructor(message = 'Authentication failed') {
    super(message, 401, 'AUTHENTICATION_FAILED');
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

module.exports = {
  AppError,
  ValidationError,
  AuthenticationError,
  NotFoundError
};
```

### Global Error Handler

```javascript
// src/middleware/errorHandler.js
const logger = require('../config/logger');

module.exports = (err, req, res, next) => {
  // Log error
  logger.error({
    message: err.message,
    stack: err.stack,
    requestId: req.id,
    url: req.url,
    method: req.method
  });

  // Operational errors (expected)
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details && { details: err.details })
      }
    });
  }

  // Programming errors (unexpected)
  if (process.env.NODE_ENV === 'production') {
    // Don't leak error details in production
    return res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred'
      }
    });
  }

  // Development: return full error
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: err.message,
      stack: err.stack
    }
  });
};
```

---

## Logging

### Winston Configuration

```javascript
// src/config/logger.js
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    // Write all logs to console
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    // Write errors to file
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error'
    }),
    // Write all logs to file
    new winston.transports.File({
      filename: 'logs/combined.log'
    })
  ]
});

module.exports = logger;
```

### Usage

```javascript
const logger = require('../config/logger');

// Different log levels
logger.error('Error message', { error: err });
logger.warn('Warning message', { data });
logger.info('Info message', { userId: user.id });
logger.debug('Debug message', { request: req.body });

// Request logging middleware
app.use((req, res, next) => {
  logger.info({
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('user-agent')
  });
  next();
});
```

---

## Code Style Guide

### Naming Conventions

```javascript
// Variables and functions: camelCase
const userName = 'John';
function getUserById(id) { }

// Classes: PascalCase
class UserService { }

// Constants: UPPER_SNAKE_CASE
const MAX_LOGIN_ATTEMPTS = 5;

// Files: camelCase for files, PascalCase for classes
// authController.js
// User.js (model)

// Database tables/columns: snake_case
// users table
// created_at column
```

### Code Organization

```javascript
// Order of module elements:
// 1. Requires/imports
const express = require('express');
const User = require('../models/User');

// 2. Constants
const MAX_ATTEMPTS = 5;

// 3. Module exports
exports.register = async (req, res) => {
  // Function implementation
};

// 4. Helper functions (not exported)
function validatePassword(password) {
  // Implementation
}
```

### Comments

```javascript
/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @param {string} userData.username - Username
 * @param {string} userData.email - Email address
 * @param {string} userData.password - Password
 * @returns {Promise<Object>} Created user and token
 * @throws {ValidationError} If validation fails
 */
async function register(userData) {
  // Implementation
}
```

### ESLint Configuration

```javascript
// .eslintrc.js
module.exports = {
  env: {
    node: true,
    es2021: true,
    jest: true
  },
  extends: ['eslint:recommended'],
  rules: {
    'no-console': 'warn',
    'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'prefer-const': 'error',
    'no-var': 'error'
  }
};
```

---

## Performance Optimization

### Database

```javascript
// Use indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_resources_user_id ON resources(user_id);

// Use connection pooling
const pool = new Pool({
  max: 20,
  idleTimeoutMillis: 30000
});

// Optimize queries
// Bad: N+1 query
for (const user of users) {
  const posts = await Post.findByUserId(user.id);
}

// Good: Single query with JOIN
const usersWithPosts = await db.query(`
  SELECT u.*, p.*
  FROM users u
  LEFT JOIN posts p ON u.id = p.user_id
`);
```

### Caching

```javascript
const Redis = require('redis');
const client = Redis.createClient();

// Cache user data
async function getUser(id) {
  // Check cache first
  const cached = await client.get(`user:${id}`);
  if (cached) {
    return JSON.parse(cached);
  }

  // Get from database
  const user = await User.findById(id);

  // Cache for 1 hour
  await client.setEx(`user:${id}`, 3600, JSON.stringify(user));

  return user;
}
```

### Pagination

```javascript
// Always paginate list endpoints
router.get('/resources', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 10, 100);
  const offset = (page - 1) * limit;

  const resources = await Resource.find({ limit, offset });
  const total = await Resource.count();

  res.json({
    data: resources,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
});
```

---

## Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong `JWT_SECRET`
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Set up database backups
- [ ] Configure logging
- [ ] Set up monitoring
- [ ] Enable rate limiting
- [ ] Remove sensitive data from logs
- [ ] Set secure cookie flags
- [ ] Enable helmet security headers
- [ ] Configure firewall
- [ ] Set up CI/CD pipeline

### Environment Variables

```bash
# Production .env
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Database
DB_HOST=production-db.example.com
DB_PORT=5432
DB_NAME=prod_db
DB_USER=prod_user
DB_PASSWORD=<strong-password>
DB_SSL=true

# JWT (Use strong random secrets)
JWT_SECRET=<64-char-random-string>
JWT_EXPIRES_IN=24h

# CORS
CORS_ORIGIN=https://app.example.com

# Logging
LOG_LEVEL=error
```

### Docker

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DB_HOST=db
    depends_on:
      - db

  db:
    image: postgres:14
    environment:
      - POSTGRES_DB=rest_api_db
      - POSTGRES_PASSWORD=secret
    volumes:
      - postgres-data:/var/lib/postgresql/data

volumes:
  postgres-data:
```

---

## Additional Resources

- [Express.js Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Jest Documentation](https://jestjs.io/docs/getting-started)

---

**Happy coding!** For questions or issues, please refer to the project README or open a GitHub issue.
