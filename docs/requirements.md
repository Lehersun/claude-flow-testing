# REST API with Authentication - Requirements Analysis

**Project:** Production-Ready REST API with Authentication System
**Analysis Date:** 2025-11-26
**Analyst:** Research Agent
**Status:** Complete

---

## Executive Summary

This document outlines comprehensive requirements for building a production-ready REST API with authentication. The analysis covers technology stack selection, authentication strategies, security considerations, API design patterns, and implementation roadmap.

**Key Recommendations:**
- **Framework:** Express.js (proven, extensive ecosystem)
- **Authentication:** JWT with Refresh Tokens
- **Database:** PostgreSQL (relational integrity, ACID compliance)
- **Language:** TypeScript (type safety, better DX)
- **API Style:** RESTful Level 2 (Richardson Maturity Model)

---

## 1. Technology Stack Analysis

### 1.1 Backend Framework Comparison

#### Express.js ✅ RECOMMENDED
**Pros:**
- Most mature and widely adopted (54M+ weekly downloads)
- Extensive middleware ecosystem
- Large community support and documentation
- Battle-tested in production environments
- Compatible with all major auth libraries

**Cons:**
- Less opinionated (requires more setup)
- Callback-based (but works well with async/await)

**Use Case:** General-purpose REST APIs, enterprise applications

#### Fastify
**Pros:**
- High performance (3x faster than Express in benchmarks)
- Built-in schema validation (JSON Schema)
- TypeScript support out of the box
- Plugin architecture

**Cons:**
- Smaller ecosystem compared to Express
- Less community resources
- Newer and less battle-tested

**Use Case:** High-throughput microservices, performance-critical APIs

#### Koa
**Pros:**
- Modern async/await-first design
- Smaller core, more modular
- Created by Express team
- Better error handling

**Cons:**
- Smaller community
- Fewer middleware options
- More manual configuration needed

**Use Case:** Modern Node.js projects, when you want fine-grained control

### 1.2 Database Selection

#### PostgreSQL ✅ RECOMMENDED
**Pros:**
- ACID compliance (data integrity)
- Rich data types (JSON, arrays, JSONB)
- Excellent for relational data (users, roles, permissions)
- Row-level security features
- Best-in-class performance for complex queries
- Strong community and tooling

**Cons:**
- More complex setup than NoSQL
- Requires schema design upfront

**Use Case:** Authentication systems, transactional data, relational queries

#### MongoDB
**Pros:**
- Flexible schema (JSON documents)
- Horizontal scalability
- Fast for simple queries
- Good for rapidly changing schemas

**Cons:**
- No ACID guarantees across documents (before v4.0)
- Potential data inconsistency
- Less suitable for complex relationships

**Use Case:** Unstructured data, rapid prototyping, document-heavy apps

### 1.3 Authentication Libraries

#### jsonwebtoken + bcrypt ✅ RECOMMENDED
**Pros:**
- Lightweight and focused
- Full control over implementation
- No framework lock-in
- Industry standard

**Implementation:**
```javascript
jsonwebtoken: JWT generation and verification
bcrypt: Password hashing
express-validator: Input validation
```

#### Passport.js
**Pros:**
- 500+ authentication strategies
- Well-documented
- Supports OAuth, SAML, etc.

**Cons:**
- Overkill for simple JWT auth
- More complex configuration
- Additional abstraction layer

**Use Case:** Multi-provider authentication (Google, Facebook, GitHub)

### 1.4 Additional Dependencies

```json
{
  "core": {
    "express": "^4.18.2",
    "typescript": "^5.3.3",
    "dotenv": "^16.3.1"
  },
  "database": {
    "pg": "^8.11.3",
    "typeorm": "^0.3.17"
  },
  "authentication": {
    "jsonwebtoken": "^9.0.2",
    "bcrypt": "^5.1.1",
    "express-rate-limit": "^7.1.5"
  },
  "validation": {
    "express-validator": "^7.0.1",
    "joi": "^17.11.0"
  },
  "security": {
    "helmet": "^7.1.0",
    "cors": "^2.8.5",
    "express-mongo-sanitize": "^2.2.0"
  },
  "monitoring": {
    "winston": "^3.11.0",
    "morgan": "^1.10.0"
  },
  "development": {
    "nodemon": "^3.0.2",
    "ts-node": "^10.9.2",
    "eslint": "^8.56.0",
    "jest": "^29.7.0",
    "supertest": "^6.3.3"
  }
}
```

---

## 2. Authentication Strategy

### 2.1 JWT vs Session-Based Authentication

| Feature | JWT | Session-Based |
|---------|-----|---------------|
| **Scalability** | Excellent (stateless) | Moderate (requires session store) |
| **Performance** | High (no DB lookup) | Lower (session lookup) |
| **Security** | Token can't be revoked easily | Easy to revoke |
| **Mobile Support** | Excellent | More complex |
| **CSRF Protection** | Not needed | Required |
| **Storage** | Client-side (localStorage/cookie) | Server-side |

### 2.2 Recommended Authentication Flow: JWT with Refresh Tokens ✅

**Why JWT with Refresh Tokens?**
- Combines stateless benefits of JWT
- Allows token revocation via refresh token blacklist
- Short-lived access tokens (15-30 min)
- Long-lived refresh tokens (7-30 days)
- Secure token rotation

**Implementation Architecture:**

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │
       │ 1. POST /auth/login
       │    { email, password }
       ▼
┌─────────────────────────────┐
│      API Server             │
│                             │
│  2. Validate credentials    │
│  3. Generate tokens:        │
│     - Access Token (15min)  │
│     - Refresh Token (7d)    │
└──────┬──────────────────────┘
       │
       │ 4. Return both tokens
       ▼
┌─────────────┐
│   Client    │
│  Stores:    │
│  - Access (memory/state)    │
│  - Refresh (httpOnly cookie)│
└──────┬──────────────────────┘
       │
       │ 5. API requests with
       │    Authorization: Bearer {access}
       ▼
┌─────────────────────────────┐
│  Protected Endpoints        │
│  - Verify access token      │
│  - Check expiration         │
└─────────────────────────────┘

When Access Token Expires:
┌─────────────┐
│   Client    │──► POST /auth/refresh
└─────────────┘    (with refresh token)
       │
       ▼
┌─────────────────────────────┐
│  Refresh Endpoint           │
│  1. Verify refresh token    │
│  2. Check not blacklisted   │
│  3. Issue new access token  │
│  4. Rotate refresh token    │
└─────────────────────────────┘
```

### 2.3 Token Structure

**Access Token Payload:**
```json
{
  "sub": "user_id",
  "email": "user@example.com",
  "role": "user",
  "permissions": ["read:own", "write:own"],
  "iat": 1700000000,
  "exp": 1700001800
}
```

**Refresh Token Payload:**
```json
{
  "sub": "user_id",
  "type": "refresh",
  "jti": "unique_token_id",
  "iat": 1700000000,
  "exp": 1700604800
}
```

### 2.4 Security Measures

1. **Password Security**
   - bcrypt with cost factor 12
   - Minimum 8 characters, must include uppercase, lowercase, number, special char
   - Password reset with time-limited tokens
   - Account lockout after 5 failed attempts

2. **Token Security**
   - Access tokens: Short-lived (15-30 minutes)
   - Refresh tokens: Stored in httpOnly, secure, sameSite cookies
   - Token rotation on refresh
   - Blacklist for revoked tokens (Redis recommended)

3. **Rate Limiting**
   - Login attempts: 5 per 15 minutes per IP
   - API requests: 100 per 15 minutes per user
   - Registration: 3 per hour per IP

---

## 3. API Design Patterns

### 3.1 RESTful Principles

**Richardson Maturity Model - Level 2** (Resources + HTTP Verbs)

```
Level 0: Single endpoint, single method (RPC)
Level 1: Multiple endpoints (Resources)
Level 2: HTTP verbs + status codes ✅ TARGET
Level 3: HATEOAS (Hypermedia)
```

### 3.2 API Endpoint Structure

```
/api/v1
├── /auth
│   ├── POST   /register          # Create new user
│   ├── POST   /login             # Authenticate user
│   ├── POST   /logout            # Invalidate refresh token
│   ├── POST   /refresh           # Get new access token
│   ├── POST   /forgot-password   # Request password reset
│   └── POST   /reset-password    # Reset password with token
│
├── /users
│   ├── GET    /users             # List users (admin)
│   ├── GET    /users/:id         # Get user by ID
│   ├── GET    /users/me          # Get current user
│   ├── PATCH  /users/:id         # Update user
│   ├── DELETE /users/:id         # Delete user (admin)
│   └── POST   /users/:id/avatar  # Upload avatar
│
├── /profile
│   ├── GET    /profile           # Get own profile
│   ├── PATCH  /profile           # Update own profile
│   └── PATCH  /profile/password  # Change password
│
└── /admin
    ├── GET    /admin/stats       # System statistics
    └── GET    /admin/logs        # Audit logs
```

### 3.3 HTTP Methods & Status Codes

| Method | Purpose | Success Code | Error Codes |
|--------|---------|--------------|-------------|
| GET | Retrieve resource(s) | 200 OK | 404, 401, 403 |
| POST | Create resource | 201 Created | 400, 401, 409 |
| PATCH | Partial update | 200 OK | 400, 401, 403, 404 |
| PUT | Full replacement | 200 OK | 400, 401, 403, 404 |
| DELETE | Remove resource | 204 No Content | 401, 403, 404 |

**Error Response Format:**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ],
    "timestamp": "2025-11-26T12:00:00Z",
    "path": "/api/v1/auth/register"
  }
}
```

### 3.4 Versioning Strategy

**URL Versioning** (Recommended for simplicity)
```
/api/v1/users
/api/v2/users
```

**Alternatives:**
- Header versioning: `Accept: application/vnd.api.v1+json`
- Query parameter: `/api/users?version=1`

### 3.5 Pagination, Filtering, Sorting

```
GET /api/v1/users?page=1&limit=20&sort=-createdAt&filter[role]=admin

Response:
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  },
  "links": {
    "self": "/api/v1/users?page=1&limit=20",
    "next": "/api/v1/users?page=2&limit=20",
    "prev": null
  }
}
```

---

## 4. Security Requirements (OWASP API Security Top 10)

### 4.1 Critical Security Measures

1. **API1:2023 - Broken Object Level Authorization (BOLA)**
   ```javascript
   // ✅ Verify user owns resource
   if (resource.userId !== req.user.id && !req.user.isAdmin) {
     throw new ForbiddenError();
   }
   ```

2. **API2:2023 - Broken Authentication**
   - Implement JWT with refresh tokens
   - Strong password policies
   - Multi-factor authentication (future enhancement)
   - Account lockout mechanisms

3. **API3:2023 - Broken Object Property Level Authorization**
   - Use DTOs to control exposed fields
   - Separate read/write schemas
   ```javascript
   // Don't expose sensitive fields
   const userDTO = {
     id: user.id,
     email: user.email,
     // NOT: passwordHash, refreshToken
   };
   ```

4. **API4:2023 - Unrestricted Resource Consumption**
   - Rate limiting (express-rate-limit)
   - Request size limits
   - Pagination requirements
   - Timeout configurations

5. **API5:2023 - Broken Function Level Authorization**
   - Role-based access control (RBAC)
   - Permission checking middleware
   ```javascript
   router.delete('/users/:id',
     authenticate,
     authorize(['admin']),
     deleteUser
   );
   ```

6. **API6:2023 - Unrestricted Access to Sensitive Business Flows**
   - Transaction rate limiting
   - CAPTCHA for sensitive operations
   - Email verification for critical actions

7. **API7:2023 - Server Side Request Forgery (SSRF)**
   - Validate and sanitize URLs
   - Whitelist allowed domains
   - No user-controlled redirects

8. **API8:2023 - Security Misconfiguration**
   - Helmet.js for security headers
   - Remove X-Powered-By header
   - CORS configuration
   - Environment-specific configs

9. **API9:2023 - Improper Inventory Management**
   - API documentation (OpenAPI/Swagger)
   - Version deprecation policy
   - Endpoint inventory tracking

10. **API10:2023 - Unsafe Consumption of APIs**
    - Validate all external API responses
    - Timeout external requests
    - Don't trust third-party data

### 4.2 Additional Security Headers (Helmet.js)

```javascript
helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
})
```

### 4.3 CORS Configuration

```javascript
cors({
  origin: process.env.ALLOWED_ORIGINS.split(','),
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
})
```

### 4.4 Input Validation & Sanitization

**All inputs must be validated:**
```javascript
// express-validator example
body('email')
  .isEmail()
  .normalizeEmail()
  .trim(),
body('password')
  .isLength({ min: 8 })
  .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
```

---

## 5. Database Schema

### 5.1 Entity Relationship Diagram

```
┌─────────────────┐
│     users       │
├─────────────────┤
│ id (PK)         │
│ email (unique)  │
│ passwordHash    │
│ firstName       │
│ lastName        │
│ role            │
│ isVerified      │
│ failedAttempts  │
│ lockUntil       │
│ createdAt       │
│ updatedAt       │
└────────┬────────┘
         │
         │ 1:N
         │
┌────────┴────────┐
│ refresh_tokens  │
├─────────────────┤
│ id (PK)         │
│ userId (FK)     │
│ token           │
│ jti (unique)    │
│ expiresAt       │
│ isRevoked       │
│ createdAt       │
└────────┬────────┘
         │
         │ 1:1
         │
┌────────┴────────┐
│ user_profiles   │
├─────────────────┤
│ id (PK)         │
│ userId (FK)     │
│ avatarUrl       │
│ bio             │
│ phoneNumber     │
│ dateOfBirth     │
│ updatedAt       │
└─────────────────┘
```

### 5.2 SQL Schema (PostgreSQL)

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('user', 'admin', 'moderator')),
  is_verified BOOLEAN DEFAULT FALSE,
  failed_login_attempts INTEGER DEFAULT 0,
  lock_until TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Refresh tokens table
CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL,
  jti UUID UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  is_revoked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User profiles table
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  avatar_url VARCHAR(500),
  bio TEXT,
  phone_number VARCHAR(20),
  date_of_birth DATE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Password reset tokens table
CREATE TABLE password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  is_used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_jti ON refresh_tokens(jti);
CREATE INDEX idx_password_reset_user_id ON password_reset_tokens(user_id);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

---

## 6. Middleware Architecture

### 6.1 Request Pipeline

```
Client Request
     │
     ▼
┌─────────────────┐
│ CORS Middleware │ ◄── Allow cross-origin requests
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Helmet (Security)│ ◄── Security headers
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Rate Limiter    │ ◄── Prevent abuse
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Body Parser     │ ◄── Parse JSON/URL-encoded
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Request Logger  │ ◄── Log all requests (morgan)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Route Handler   │
│  ├─ Validator   │ ◄── Validate input
│  ├─ Authenticate│ ◄── Verify JWT
│  ├─ Authorize   │ ◄── Check permissions
│  └─ Controller  │ ◄── Business logic
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Error Handler   │ ◄── Catch and format errors
└────────┬────────┘
         │
         ▼
   Client Response
```

### 6.2 Custom Middleware Implementation

**Authentication Middleware:**
```javascript
export const authenticate = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};
```

**Authorization Middleware:**
```javascript
export const authorize = (roles: string[]) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
};
```

---

## 7. Error Handling Strategy

### 7.1 Error Classes

```typescript
class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401);
  }
}

class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(message, 403);
  }
}

class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404);
  }
}
```

### 7.2 Global Error Handler

```javascript
export const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;

  if (process.env.NODE_ENV === 'development') {
    res.status(err.statusCode).json({
      error: {
        message: err.message,
        stack: err.stack,
        statusCode: err.statusCode
      }
    });
  } else {
    // Production: don't leak stack traces
    res.status(err.statusCode).json({
      error: {
        code: err.code || 'INTERNAL_ERROR',
        message: err.isOperational ? err.message : 'Something went wrong',
        timestamp: new Date().toISOString(),
        path: req.path
      }
    });
  }

  // Log error
  logger.error({
    message: err.message,
    statusCode: err.statusCode,
    stack: err.stack,
    path: req.path,
    method: req.method
  });
};
```

---

## 8. Logging & Monitoring

### 8.1 Winston Logger Configuration

```javascript
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error'
    }),
    new winston.transports.File({
      filename: 'logs/combined.log'
    })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}
```

### 8.2 Monitoring Metrics

**Track:**
- Request count per endpoint
- Response times (P50, P95, P99)
- Error rates
- Authentication success/failure rates
- Database query performance
- Memory and CPU usage

**Tools:**
- Prometheus (metrics collection)
- Grafana (visualization)
- Sentry (error tracking)

---

## 9. Testing Strategy

### 9.1 Test Pyramid

```
        ┌─────────────┐
        │   E2E (5%)  │ ◄── Full API workflows
        └─────────────┘
      ┌─────────────────┐
      │ Integration(15%)│ ◄── Controller + Service + DB
      └─────────────────┘
    ┌───────────────────────┐
    │  Unit Tests (80%)     │ ◄── Individual functions
    └───────────────────────┘
```

### 9.2 Testing Requirements

**Unit Tests (Jest):**
- All service methods
- All middleware functions
- Utility functions
- Target: 80%+ code coverage

**Integration Tests (Supertest):**
- All API endpoints
- Authentication flows
- Database operations
- Error scenarios

**E2E Tests:**
- Complete user registration flow
- Login and token refresh flow
- Protected resource access
- Password reset flow

### 9.3 Test Example

```javascript
describe('POST /api/v1/auth/register', () => {
  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'test@example.com',
        password: 'Test123!@#',
        firstName: 'John',
        lastName: 'Doe'
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('user');
    expect(res.body.user.email).toBe('test@example.com');
  });

  it('should reject duplicate email', async () => {
    // First registration
    await request(app).post('/api/v1/auth/register').send(userData);

    // Duplicate attempt
    const res = await request(app).post('/api/v1/auth/register').send(userData);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_EMAIL');
  });
});
```

---

## 10. Environment Configuration

### 10.1 Environment Variables

```env
# Server
NODE_ENV=development
PORT=3000
API_VERSION=v1

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/apidb
DB_POOL_MIN=2
DB_POOL_MAX=10

# JWT
JWT_ACCESS_SECRET=your-access-secret-min-32-chars
JWT_REFRESH_SECRET=your-refresh-secret-min-32-chars
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Security
BCRYPT_ROUNDS=12
MAX_LOGIN_ATTEMPTS=5
LOCK_TIME=15m

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8080

# Rate Limiting
RATE_LIMIT_WINDOW=15m
RATE_LIMIT_MAX_REQUESTS=100

# Email (for password reset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Logging
LOG_LEVEL=info
LOG_DIR=./logs

# Redis (for token blacklist)
REDIS_URL=redis://localhost:6379
```

---

## 11. Project Structure

```
src/
├── config/
│   ├── database.ts          # Database configuration
│   ├── jwt.ts               # JWT configuration
│   └── logger.ts            # Winston logger setup
│
├── controllers/
│   ├── auth.controller.ts   # Authentication handlers
│   └── user.controller.ts   # User CRUD handlers
│
├── middleware/
│   ├── authenticate.ts      # JWT verification
│   ├── authorize.ts         # Role-based access
│   ├── validate.ts          # Input validation
│   ├── rateLimiter.ts       # Rate limiting
│   └── errorHandler.ts      # Global error handler
│
├── models/
│   ├── User.ts              # User entity
│   ├── RefreshToken.ts      # Refresh token entity
│   └── UserProfile.ts       # User profile entity
│
├── routes/
│   ├── auth.routes.ts       # /api/v1/auth
│   ├── user.routes.ts       # /api/v1/users
│   └── index.ts             # Route aggregator
│
├── services/
│   ├── auth.service.ts      # Auth business logic
│   ├── user.service.ts      # User business logic
│   ├── email.service.ts     # Email sending
│   └── token.service.ts     # Token management
│
├── utils/
│   ├── AppError.ts          # Custom error classes
│   ├── asyncHandler.ts      # Async wrapper
│   └── validators.ts        # Validation schemas
│
├── types/
│   └── express.d.ts         # TypeScript type extensions
│
├── app.ts                   # Express app setup
└── server.ts                # Server entry point

tests/
├── unit/
│   ├── services/
│   └── middleware/
│
└── integration/
    ├── auth.test.ts
    └── user.test.ts
```

---

## 12. Implementation Roadmap

### Phase 1: Foundation (Week 1)
- [ ] Project setup (TypeScript, Express, ESLint, Prettier)
- [ ] Database setup (PostgreSQL, TypeORM)
- [ ] Environment configuration
- [ ] Basic folder structure
- [ ] Logger configuration

### Phase 2: Core Authentication (Week 2)
- [ ] User model and migrations
- [ ] Password hashing with bcrypt
- [ ] JWT token generation/verification
- [ ] Register endpoint
- [ ] Login endpoint
- [ ] Logout endpoint
- [ ] Unit tests for auth service

### Phase 3: Advanced Auth Features (Week 3)
- [ ] Refresh token mechanism
- [ ] Password reset flow
- [ ] Email verification
- [ ] Account lockout
- [ ] Integration tests for auth

### Phase 4: User Management (Week 4)
- [ ] User CRUD endpoints
- [ ] Profile management
- [ ] Role-based access control
- [ ] Avatar upload
- [ ] User tests

### Phase 5: Security & Performance (Week 5)
- [ ] Rate limiting
- [ ] Input validation
- [ ] Security headers (Helmet)
- [ ] CORS configuration
- [ ] Request sanitization
- [ ] Performance testing

### Phase 6: Production Readiness (Week 6)
- [ ] Error handling refinement
- [ ] API documentation (Swagger)
- [ ] Monitoring setup
- [ ] Load testing
- [ ] Security audit
- [ ] Deployment preparation

---

## 13. Performance Considerations

### 13.1 Database Optimization

1. **Indexing Strategy**
   - Index on frequently queried fields (email, id)
   - Composite indexes for multi-column queries
   - Avoid over-indexing (impacts write performance)

2. **Connection Pooling**
   ```javascript
   {
     min: 2,
     max: 10,
     acquire: 30000,
     idle: 10000
   }
   ```

3. **Query Optimization**
   - Use SELECT only needed fields
   - Implement pagination
   - Avoid N+1 queries (use JOINs or eager loading)

### 13.2 Caching Strategy

**Redis for:**
- Refresh token blacklist
- Rate limiting counters
- Session data (if needed)
- Frequently accessed user data

```javascript
// Example: Cache user data
const cachedUser = await redis.get(`user:${userId}`);
if (cachedUser) return JSON.parse(cachedUser);

const user = await db.users.findById(userId);
await redis.setex(`user:${userId}`, 300, JSON.stringify(user));
```

### 13.3 Response Time Targets

- P50 (median): < 100ms
- P95: < 300ms
- P99: < 1000ms

---

## 14. Documentation Requirements

### 14.1 API Documentation (OpenAPI/Swagger)

**Include:**
- Endpoint descriptions
- Request/response schemas
- Authentication requirements
- Example requests/responses
- Error codes

### 14.2 Code Documentation

**Requirements:**
- JSDoc comments for all public functions
- README with setup instructions
- Architecture decision records (ADRs)
- Deployment guide
- Security guidelines

---

## 15. Deployment Considerations

### 15.1 Environment Setup

**Development:**
- Local PostgreSQL
- Local Redis
- Hot reload (nodemon)
- Detailed logging

**Staging:**
- Cloud database (AWS RDS)
- Cloud Redis (ElastiCache)
- Staging domain
- Similar to production

**Production:**
- Multi-AZ database
- Redis cluster
- Load balancer
- CDN for static assets
- Monitoring and alerts

### 15.2 CI/CD Pipeline

```yaml
# Example GitHub Actions
name: CI/CD

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - Checkout code
      - Install dependencies
      - Run linter
      - Run type check
      - Run tests
      - Check coverage (min 80%)

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    steps:
      - Build Docker image
      - Push to registry
      - Deploy to production
```

---

## 16. Key Decisions Summary

| Decision Point | Chosen Solution | Rationale |
|---------------|-----------------|-----------|
| **Framework** | Express.js | Mature ecosystem, proven in production |
| **Language** | TypeScript | Type safety, better DX |
| **Database** | PostgreSQL | ACID compliance, relational integrity |
| **Authentication** | JWT + Refresh Tokens | Scalable, stateless with revocation support |
| **Password Hashing** | bcrypt | Industry standard, adjustable cost |
| **Validation** | express-validator | Express integration, comprehensive |
| **Testing** | Jest + Supertest | Best-in-class for Node.js |
| **Logging** | Winston | Flexible, production-ready |
| **Security** | Helmet + CORS + Rate Limiting | OWASP compliance |
| **API Style** | REST Level 2 | Balance of simplicity and standards |

---

## 17. Risk Analysis

### High Priority Risks

1. **Token Theft**
   - **Mitigation:** Short-lived access tokens, httpOnly cookies, HTTPS only

2. **SQL Injection**
   - **Mitigation:** Parameterized queries (TypeORM), input validation

3. **Brute Force Attacks**
   - **Mitigation:** Rate limiting, account lockout, CAPTCHA

4. **Data Breach**
   - **Mitigation:** Encryption at rest, bcrypt for passwords, audit logging

5. **DDoS**
   - **Mitigation:** Rate limiting, CDN, load balancer

---

## 18. Success Metrics

### Technical Metrics
- Response time P95 < 300ms
- 99.9% uptime
- 80%+ test coverage
- Zero critical security vulnerabilities
- < 1% error rate

### Business Metrics
- User registration completion rate
- Login success rate
- API adoption rate
- Developer satisfaction score

---

## 19. Future Enhancements

**Phase 2 Features:**
- Multi-factor authentication (TOTP)
- OAuth2 integration (Google, GitHub)
- WebSocket support for real-time features
- API key management
- Audit logging dashboard
- Advanced analytics
- GraphQL alternative endpoint
- Microservices migration path

---

## 20. References & Resources

### Documentation
- Express.js: https://expressjs.com/
- TypeORM: https://typeorm.io/
- JWT Best Practices: https://tools.ietf.org/html/rfc8725
- OWASP API Security: https://owasp.org/www-project-api-security/

### Libraries
- jsonwebtoken: https://github.com/auth0/node-jsonwebtoken
- bcrypt: https://github.com/kelektiv/node.bcrypt.js
- helmet: https://helmetjs.github.io/
- express-validator: https://express-validator.github.io/

### Learning Resources
- REST API Design Rulebook (O'Reilly)
- Building Microservices (Sam Newman)
- Node.js Design Patterns (Mario Casciaro)

---

## Conclusion

This requirements analysis provides a comprehensive foundation for building a production-ready REST API with authentication. The recommended stack (Express.js + TypeScript + PostgreSQL + JWT) offers the best balance of maturity, performance, security, and developer experience.

**Next Steps:**
1. Review and approve this requirements document
2. Set up development environment
3. Begin Phase 1 implementation
4. Coordinate with coder agent for implementation
5. Coordinate with tester agent for test coverage

**Ready for Implementation:** ✅

---

**Document Version:** 1.0
**Last Updated:** 2025-11-26
**Approval Status:** Pending Review
