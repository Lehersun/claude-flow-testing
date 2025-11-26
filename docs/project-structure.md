# Project Structure Documentation

## Overview

This document outlines the complete directory structure and file organization for the REST API project with authentication.

## Directory Structure

```
api-project/
├── src/
│   ├── config/
│   │   ├── database.js           # Database connection and pooling
│   │   ├── redis.js              # Redis client configuration
│   │   ├── auth.js               # JWT and auth configuration
│   │   ├── logger.js             # Winston logger setup
│   │   └── index.js              # Centralized config exports
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js    # JWT verification and auth
│   │   ├── validation.middleware.js  # Request validation
│   │   ├── error.middleware.js   # Error handling
│   │   ├── logger.middleware.js  # Request/response logging
│   │   ├── rate-limit.middleware.js  # Rate limiting
│   │   └── index.js              # Middleware exports
│   │
│   ├── routes/
│   │   ├── v1/
│   │   │   ├── auth.routes.js    # Authentication endpoints
│   │   │   ├── user.routes.js    # User management endpoints
│   │   │   ├── resource.routes.js # Resource endpoints
│   │   │   └── index.js          # Route aggregation
│   │   └── index.js              # API version routing
│   │
│   ├── controllers/
│   │   ├── auth.controller.js    # Auth business logic handlers
│   │   ├── user.controller.js    # User business logic handlers
│   │   ├── resource.controller.js # Resource business logic handlers
│   │   └── index.js              # Controller exports
│   │
│   ├── services/
│   │   ├── auth.service.js       # Authentication services
│   │   ├── user.service.js       # User services
│   │   ├── resource.service.js   # Resource services
│   │   ├── token.service.js      # JWT token services
│   │   ├── email.service.js      # Email services (future)
│   │   └── index.js              # Service exports
│   │
│   ├── models/
│   │   ├── user.model.js         # User database model
│   │   ├── refresh-token.model.js # Refresh token model
│   │   ├── resource.model.js     # Resource model
│   │   └── index.js              # Model exports
│   │
│   ├── utils/
│   │   ├── errors.js             # Custom error classes
│   │   ├── validators.js         # Validation schemas (Joi)
│   │   ├── helpers.js            # Helper functions
│   │   ├── constants.js          # Application constants
│   │   └── index.js              # Utility exports
│   │
│   ├── db/
│   │   ├── migrations/           # Database migration files
│   │   │   ├── 001_create_users_table.js
│   │   │   ├── 002_create_refresh_tokens_table.js
│   │   │   └── 003_create_resources_table.js
│   │   ├── seeds/                # Database seed files
│   │   │   ├── 001_users.js
│   │   │   └── 002_resources.js
│   │   └── knexfile.js           # Knex configuration
│   │
│   ├── app.js                    # Express app setup
│   └── server.js                 # Server entry point
│
├── tests/
│   ├── unit/
│   │   ├── services/
│   │   │   ├── auth.service.test.js
│   │   │   ├── user.service.test.js
│   │   │   └── token.service.test.js
│   │   ├── utils/
│   │   │   ├── validators.test.js
│   │   │   └── helpers.test.js
│   │   └── models/
│   │       ├── user.model.test.js
│   │       └── resource.model.test.js
│   │
│   ├── integration/
│   │   ├── auth.integration.test.js
│   │   ├── user.integration.test.js
│   │   └── resource.integration.test.js
│   │
│   ├── e2e/
│   │   ├── auth-flow.e2e.test.js
│   │   └── resource-crud.e2e.test.js
│   │
│   ├── fixtures/
│   │   ├── users.json            # Test data
│   │   └── resources.json        # Test data
│   │
│   └── helpers/
│       ├── setup.js              # Test setup
│       ├── teardown.js           # Test cleanup
│       └── factories.js          # Test data factories
│
├── config/
│   ├── development.env           # Development environment
│   ├── staging.env               # Staging environment
│   ├── production.env            # Production environment (template)
│   └── test.env                  # Test environment
│
├── scripts/
│   ├── setup-db.js               # Database setup script
│   ├── seed-db.js                # Database seeding script
│   ├── generate-keys.js          # Generate JWT keys
│   └── health-check.js           # Health check utility
│
├── docs/
│   ├── architecture.md           # System architecture (this file)
│   ├── project-structure.md      # Project structure (this file)
│   ├── api-reference.md          # API documentation
│   ├── deployment.md             # Deployment guide
│   └── contributing.md           # Contribution guidelines
│
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                # CI pipeline
│   │   └── cd.yml                # CD pipeline
│   └── PULL_REQUEST_TEMPLATE.md
│
├── .husky/                       # Git hooks
│   ├── pre-commit
│   └── pre-push
│
├── .env.example                  # Environment variables template
├── .gitignore                    # Git ignore rules
├── .eslintrc.js                  # ESLint configuration
├── .prettierrc                   # Prettier configuration
├── jest.config.js                # Jest test configuration
├── package.json                  # NPM dependencies
├── package-lock.json             # NPM lock file
├── README.md                     # Project README
└── LICENSE                       # License file
```

## Module Descriptions

### 1. Source Code (`src/`)

#### Config (`src/config/`)
Centralized configuration management for all application components.

**Files:**
- `database.js` - PostgreSQL connection pool, query builder (Knex.js)
- `redis.js` - Redis client for caching and token blacklisting
- `auth.js` - JWT configuration (secret keys, expiration times)
- `logger.js` - Winston logger with transports and formats
- `index.js` - Exports all configuration modules

#### Middleware (`src/middleware/`)
Express middleware functions for cross-cutting concerns.

**Files:**
- `auth.middleware.js` - JWT verification, token validation, user attachment
- `validation.middleware.js` - Request body/query/params validation using Joi
- `error.middleware.js` - Centralized error handling and formatting
- `logger.middleware.js` - HTTP request/response logging
- `rate-limit.middleware.js` - Rate limiting per endpoint
- `index.js` - Exports all middleware

#### Routes (`src/routes/`)
API endpoint definitions and routing.

**Structure:**
```
routes/
├── v1/                   # API version 1
│   ├── auth.routes.js    # POST /api/v1/auth/register, /login, /logout, /refresh
│   ├── user.routes.js    # GET/PATCH/DELETE /api/v1/users/*
│   ├── resource.routes.js # CRUD /api/v1/resources/*
│   └── index.js          # Aggregates all v1 routes
└── index.js              # Mounts versioned routes
```

#### Controllers (`src/controllers/`)
Request handlers that coordinate between routes and services.

**Responsibilities:**
- Parse request data
- Call appropriate services
- Format responses
- Handle HTTP-specific logic

**Files:**
- `auth.controller.js` - Handles registration, login, logout, token refresh
- `user.controller.js` - Handles user CRUD operations
- `resource.controller.js` - Handles resource CRUD operations

#### Services (`src/services/`)
Business logic layer, isolated from HTTP concerns.

**Responsibilities:**
- Core business logic
- Data validation
- Database operations via models
- External service integration

**Files:**
- `auth.service.js` - Password hashing, credential verification
- `user.service.js` - User creation, updates, deletion
- `resource.service.js` - Resource management logic
- `token.service.js` - JWT generation, verification, refresh logic
- `email.service.js` - Email sending (future feature)

#### Models (`src/models/`)
Database access layer using Knex.js query builder.

**Responsibilities:**
- Database queries
- Data transformation
- Relationships
- Transactions

**Files:**
- `user.model.js` - User table operations
- `refresh-token.model.js` - Refresh token storage and retrieval
- `resource.model.js` - Resource table operations

#### Utils (`src/utils/`)
Shared utility functions and helpers.

**Files:**
- `errors.js` - Custom error classes (ValidationError, UnauthorizedError, etc.)
- `validators.js` - Joi validation schemas
- `helpers.js` - Common helper functions (format responses, sanitize data)
- `constants.js` - Application-wide constants

#### Database (`src/db/`)
Database migrations and seeds.

**Structure:**
```
db/
├── migrations/           # Sequential migration files
│   ├── 001_create_users_table.js
│   ├── 002_create_refresh_tokens_table.js
│   └── 003_create_resources_table.js
├── seeds/               # Database seed data
│   ├── 001_users.js
│   └── 002_resources.js
└── knexfile.js          # Knex configuration
```

### 2. Tests (`tests/`)

#### Unit Tests (`tests/unit/`)
Test individual functions and methods in isolation.

**Coverage:**
- Services (business logic)
- Utilities (validators, helpers)
- Models (data operations)

#### Integration Tests (`tests/integration/`)
Test interactions between components.

**Coverage:**
- API endpoints with database
- Service + Model integration
- Middleware chains

#### E2E Tests (`tests/e2e/`)
Test complete user workflows.

**Coverage:**
- Full authentication flow
- Resource CRUD operations
- Multi-step user scenarios

### 3. Configuration (`config/`)

Environment-specific configuration files.

**Files:**
- `development.env` - Local development settings
- `staging.env` - Staging environment settings
- `production.env` - Production settings (template, secrets separate)
- `test.env` - Test environment settings

### 4. Scripts (`scripts/`)

Utility scripts for common tasks.

**Files:**
- `setup-db.js` - Initialize database, run migrations
- `seed-db.js` - Populate database with sample data
- `generate-keys.js` - Generate RSA key pairs for JWT
- `health-check.js` - Check application and dependencies health

### 5. Documentation (`docs/`)

Project documentation.

**Files:**
- `architecture.md` - System architecture and design decisions
- `project-structure.md` - This file
- `api-reference.md` - API endpoint documentation
- `deployment.md` - Deployment instructions
- `contributing.md` - Contribution guidelines

## File Naming Conventions

### General Rules
- Use kebab-case for files: `auth.controller.js`
- Use descriptive names: `refresh-token.model.js` not `rt.model.js`
- Group related files: `*.controller.js`, `*.service.js`, `*.model.js`

### Module Patterns
- Controllers: `[resource].controller.js`
- Services: `[resource].service.js`
- Models: `[resource].model.js`
- Routes: `[resource].routes.js`
- Tests: `[file].test.js` or `[feature].integration.test.js`

## Import/Export Patterns

### Index Files
Each directory has an `index.js` that exports all modules:

```javascript
// src/services/index.js
module.exports = {
  authService: require('./auth.service'),
  userService: require('./user.service'),
  resourceService: require('./resource.service'),
  tokenService: require('./token.service'),
};
```

### Usage
```javascript
// In controllers
const { authService, tokenService } = require('../services');
```

## Environment Variables

### Required Variables
```env
# Server
NODE_ENV=development
PORT=3000
API_VERSION=v1

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=api_db
DB_USER=api_user
DB_PASSWORD=secure_password
DB_POOL_MIN=2
DB_POOL_MAX=10

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# JWT
JWT_ACCESS_SECRET=your-access-token-secret
JWT_REFRESH_SECRET=your-refresh-token-secret
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
LOG_FILE=./logs/app.log
```

## Dependency Management

### Production Dependencies
```json
{
  "express": "^4.18.0",
  "pg": "^8.11.0",
  "knex": "^3.0.0",
  "bcrypt": "^5.1.0",
  "jsonwebtoken": "^9.0.0",
  "redis": "^4.6.0",
  "helmet": "^7.1.0",
  "cors": "^2.8.5",
  "express-rate-limit": "^7.1.0",
  "joi": "^17.11.0",
  "winston": "^3.11.0",
  "dotenv": "^16.3.0"
}
```

### Development Dependencies
```json
{
  "jest": "^29.7.0",
  "supertest": "^6.3.0",
  "eslint": "^8.55.0",
  "prettier": "^3.1.0",
  "nodemon": "^3.0.0",
  "husky": "^8.0.0",
  "lint-staged": "^15.2.0"
}
```

## Build and Deployment

### NPM Scripts
```json
{
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "test": "jest --coverage",
    "test:watch": "jest --watch",
    "test:unit": "jest tests/unit",
    "test:integration": "jest tests/integration",
    "test:e2e": "jest tests/e2e",
    "lint": "eslint src tests",
    "lint:fix": "eslint src tests --fix",
    "format": "prettier --write \"src/**/*.js\" \"tests/**/*.js\"",
    "migrate:latest": "knex migrate:latest --knexfile src/db/knexfile.js",
    "migrate:rollback": "knex migrate:rollback --knexfile src/db/knexfile.js",
    "seed:run": "knex seed:run --knexfile src/db/knexfile.js",
    "db:setup": "node scripts/setup-db.js",
    "keys:generate": "node scripts/generate-keys.js"
  }
}
```

## Code Organization Principles

### 1. Separation of Concerns
- Routes: HTTP endpoint definitions
- Controllers: Request/response handling
- Services: Business logic
- Models: Data access
- Utils: Shared functionality

### 2. Single Responsibility
- Each file has one clear purpose
- Each function does one thing well
- Each module exports related functionality

### 3. Dependency Injection
- Services receive dependencies via constructor
- Models receive database connection
- Easier testing and mocking

### 4. Configuration Management
- All config in `src/config/`
- Environment variables via `.env`
- No hardcoded values

### 5. Error Handling
- Custom error classes in `utils/errors.js`
- Centralized error middleware
- Consistent error responses

## Module Size Guidelines

### Recommended Limits
- Files: Max 300 lines (ideal: 100-200)
- Functions: Max 50 lines (ideal: 10-20)
- Modules: Max 10 exports per file
- Routes: Max 7 endpoints per file

### When to Split
- Controller has >5 action methods → Split into multiple controllers
- Service has >7 methods → Split into specialized services
- Model has >10 methods → Extract query builders
- Route file has >7 endpoints → Group into sub-routes

## Testing Structure

### Test File Organization
```
tests/
├── unit/
│   └── services/
│       └── auth.service.test.js    # Tests for src/services/auth.service.js
├── integration/
│   └── auth.integration.test.js    # Tests for auth endpoints
└── e2e/
    └── auth-flow.e2e.test.js      # Tests for complete auth workflow
```

### Test Naming
- Unit: `[module].test.js`
- Integration: `[feature].integration.test.js`
- E2E: `[workflow].e2e.test.js`

## Git Workflow

### Branch Strategy
- `main` - Production-ready code
- `develop` - Integration branch
- `feature/*` - Feature branches
- `bugfix/*` - Bug fix branches
- `hotfix/*` - Production hotfixes

### Commit Convention
```
<type>(<scope>): <subject>

<body>

<footer>
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

## Monitoring and Logging

### Log File Structure
```
logs/
├── app.log           # General application logs
├── error.log         # Error logs only
├── access.log        # HTTP access logs
└── audit.log         # Security audit logs
```

### Log Rotation
- Daily rotation
- Max file size: 20MB
- Keep last 14 days
- Compress old logs

## Security Considerations

### File Permissions
- Configuration files: 600 (read/write owner only)
- Scripts: 700 (execute owner only)
- Logs: 640 (read owner/group)

### Sensitive Files
Never commit:
- `.env` files (use `.env.example`)
- Private keys
- Database credentials
- API secrets

## Performance Optimization

### File Loading
- Lazy load large modules
- Use `require()` inside functions for conditional dependencies
- Cache frequently used modules

### Asset Organization
- Separate static assets from source code
- Use CDN for public assets
- Compress large files

---

**Document Version**: 1.0.0
**Last Updated**: 2025-11-26
**Author**: System Architect Agent
**Status**: Final
