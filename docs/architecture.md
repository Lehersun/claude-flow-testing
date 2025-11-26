# REST API System Architecture

## Executive Summary

This document outlines the system architecture for a production-ready REST API with JWT-based authentication, designed for scalability, security, and maintainability.

## 1. System Overview

### 1.1 Architecture Pattern
**Layered Architecture** with clear separation of concerns:
- **Presentation Layer**: HTTP routes and request handling
- **Business Logic Layer**: Controllers and services
- **Data Access Layer**: Models and database operations
- **Cross-Cutting Concerns**: Authentication, validation, logging, error handling

### 1.2 Technology Stack

#### Core Framework
- **Express.js 4.x** - Web application framework
  - **Justification**:
    - Industry standard with extensive ecosystem
    - Lightweight and flexible
    - Excellent middleware support
    - Large community and documentation
    - Performance-optimized for I/O operations

#### Authentication
- **JWT (JSON Web Tokens)** with refresh token rotation
  - Access tokens: Short-lived (15 minutes)
  - Refresh tokens: Long-lived (7 days), stored in database
  - Token blacklisting for logout functionality

#### Database
- **PostgreSQL 14+** - Primary data store
  - **Justification**:
    - ACID compliance for data integrity
    - Excellent JSON support for flexible schemas
    - Strong authentication and authorization features
    - Connection pooling support
    - Proven scalability

#### ORM/Query Builder
- **Knex.js** - SQL query builder
  - **Justification**:
    - Flexible query building
    - Database-agnostic migrations
    - Transaction support
    - No heavy ORM overhead

## 2. Application Architecture

### 2.1 Layered Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT LAYER                           │
│              (Mobile Apps, Web Apps, APIs)                  │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                   MIDDLEWARE CHAIN                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  CORS    │→ │  Helmet  │→ │   Rate   │→ │  Request │   │
│  │          │  │ (Security)│  │ Limiting │  │  Logger  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                   ROUTING LAYER                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Auth Routes  │  │ User Routes  │  │ API Routes   │     │
│  │ /api/auth/*  │  │ /api/users/* │  │ /api/v1/*    │     │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘     │
└─────────┼──────────────────┼──────────────────┼─────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│              AUTHENTICATION MIDDLEWARE                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  JWT Verification → Token Validation → User Context  │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                  CONTROLLER LAYER                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Auth       │  │    User      │  │  Resource    │     │
│  │ Controller   │  │ Controller   │  │ Controller   │     │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘     │
└─────────┼──────────────────┼──────────────────┼─────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│                   SERVICE LAYER                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Auth       │  │    User      │  │  Resource    │     │
│  │  Service     │  │  Service     │  │  Service     │     │
│  │              │  │              │  │              │     │
│  │ - Hash PWD   │  │ - CRUD Ops   │  │ - Business   │     │
│  │ - Gen Tokens │  │ - Validation │  │   Logic      │     │
│  │ - Verify     │  │ - Transform  │  │              │     │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘     │
└─────────┼──────────────────┼──────────────────┼─────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│                    MODEL LAYER                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │    User      │  │  RefreshToken│  │  Resource    │     │
│  │    Model     │  │    Model     │  │   Model      │     │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘     │
└─────────┼──────────────────┼──────────────────┼─────────────┘
          │                  │                  │
          └──────────────────┴──────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                   DATABASE LAYER                            │
│                   PostgreSQL 14+                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │    users     │  │refresh_tokens│  │  resources   │     │
│  │    table     │  │    table     │  │    table     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Authentication Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    REGISTRATION FLOW                         │
└──────────────────────────────────────────────────────────────┘

Client                Controller            Service            Database
  │                       │                    │                   │
  │──POST /auth/register─>│                    │                   │
  │  {email, password}    │                    │                   │
  │                       │──validate input───>│                   │
  │                       │                    │──check existing──>│
  │                       │                    │<──user exists?────│
  │                       │                    │──hash password──> │
  │                       │                    │──create user────> │
  │                       │<──user created─────│<──user record─────│
  │<──201 Created─────────│                    │                   │
  │  {id, email}          │                    │                   │
  │                       │                    │                   │

┌──────────────────────────────────────────────────────────────┐
│                       LOGIN FLOW                             │
└──────────────────────────────────────────────────────────────┘

Client                Controller            Service            Database
  │                       │                    │                   │
  │──POST /auth/login────>│                    │                   │
  │  {email, password}    │                    │                   │
  │                       │──validate input───>│                   │
  │                       │                    │──find user──────> │
  │                       │                    │<──user record─────│
  │                       │                    │──verify password──│
  │                       │                    │──generate tokens──│
  │                       │                    │──save refresh───> │
  │                       │<──tokens───────────│    token          │
  │<──200 OK──────────────│                    │                   │
  │  {accessToken,        │                    │                   │
  │   refreshToken}       │                    │                   │
  │                       │                    │                   │

┌──────────────────────────────────────────────────────────────┐
│                  AUTHENTICATED REQUEST                       │
└──────────────────────────────────────────────────────────────┘

Client              Middleware           Controller          Service
  │                     │                    │                   │
  │──GET /api/users────>│                    │                   │
  │  Authorization:     │                    │                   │
  │  Bearer <token>     │                    │                   │
  │                     │──verify JWT────────│                   │
  │                     │──decode payload────│                   │
  │                     │──attach user───────│                   │
  │                     │    to request      │                   │
  │                     │                    │──process request─>│
  │                     │<───────────────────│<──response────────│
  │<──200 OK────────────│                    │                   │
  │  {data}             │                    │                   │
  │                     │                    │                   │

┌──────────────────────────────────────────────────────────────┐
│                   TOKEN REFRESH FLOW                         │
└──────────────────────────────────────────────────────────────┘

Client                Controller            Service            Database
  │                       │                    │                   │
  │─POST /auth/refresh───>│                    │                   │
  │  {refreshToken}       │                    │                   │
  │                       │──validate token───>│                   │
  │                       │                    │──verify in DB───> │
  │                       │                    │<──token valid─────│
  │                       │                    │──delete old token>│
  │                       │                    │──generate new────>│
  │                       │                    │    tokens         │
  │                       │<──new tokens───────│                   │
  │<──200 OK──────────────│                    │                   │
  │  {accessToken,        │                    │                   │
  │   refreshToken}       │                    │                   │
  │                       │                    │                   │

┌──────────────────────────────────────────────────────────────┐
│                      LOGOUT FLOW                             │
└──────────────────────────────────────────────────────────────┘

Client                Controller            Service            Database
  │                       │                    │                   │
  │─POST /auth/logout────>│                    │                   │
  │  {refreshToken}       │                    │                   │
  │                       │──validate token───>│                   │
  │                       │                    │──delete token───> │
  │                       │                    │──blacklist access>│
  │                       │<──success──────────│    token (cache)  │
  │<──200 OK──────────────│                    │                   │
  │  {message}            │                    │                   │
  │                       │                    │                   │
```

## 3. Database Architecture

### 3.1 Entity Relationship Diagram

```
┌─────────────────────────────────────┐
│              users                  │
├─────────────────────────────────────┤
│ id            SERIAL PRIMARY KEY    │
│ email         VARCHAR(255) UNIQUE   │
│ password_hash VARCHAR(255) NOT NULL │
│ first_name    VARCHAR(100)          │
│ last_name     VARCHAR(100)          │
│ is_active     BOOLEAN DEFAULT TRUE  │
│ created_at    TIMESTAMP             │
│ updated_at    TIMESTAMP             │
└────────┬────────────────────────────┘
         │
         │ 1:N
         │
         ▼
┌─────────────────────────────────────┐
│         refresh_tokens              │
├─────────────────────────────────────┤
│ id            SERIAL PRIMARY KEY    │
│ user_id       INTEGER FOREIGN KEY   │──┐
│ token         VARCHAR(500) UNIQUE   │  │
│ expires_at    TIMESTAMP             │  │
│ created_at    TIMESTAMP             │  │
│ ip_address    VARCHAR(45)           │  │
│ user_agent    TEXT                  │  │
└─────────────────────────────────────┘  │
                                         │
                                         │ references
                                         │
                                         └─users(id)

┌─────────────────────────────────────┐
│           resources                 │
├─────────────────────────────────────┤
│ id            SERIAL PRIMARY KEY    │
│ user_id       INTEGER FOREIGN KEY   │──┐
│ name          VARCHAR(255)          │  │
│ description   TEXT                  │  │
│ data          JSONB                 │  │
│ created_at    TIMESTAMP             │  │
│ updated_at    TIMESTAMP             │  │
└─────────────────────────────────────┘  │
                                         │
                                         │ references
                                         │
                                         └─users(id)
```

### 3.2 Database Schema

#### users table
```sql
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name    VARCHAR(100),
  last_name     VARCHAR(100),
  is_active     BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_is_active ON users(is_active);
```

#### refresh_tokens table
```sql
CREATE TABLE refresh_tokens (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token       VARCHAR(500) UNIQUE NOT NULL,
  expires_at  TIMESTAMP NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ip_address  VARCHAR(45),
  user_agent  TEXT
);

CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);
CREATE INDEX idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);
```

#### resources table
```sql
CREATE TABLE resources (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        VARCHAR(255) NOT NULL,
  description TEXT,
  data        JSONB,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_resources_user_id ON resources(user_id);
CREATE INDEX idx_resources_data ON resources USING GIN(data);
```

## 4. Security Architecture

### 4.1 Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    SECURITY STACK                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Layer 1: Network Security                                 │
│  ┌───────────────────────────────────────────────────┐    │
│  │ - HTTPS/TLS 1.3                                   │    │
│  │ - Rate Limiting (express-rate-limit)              │    │
│  │ - DDoS Protection                                 │    │
│  └───────────────────────────────────────────────────┘    │
│                                                             │
│  Layer 2: Application Security                             │
│  ┌───────────────────────────────────────────────────┐    │
│  │ - Helmet.js (Security Headers)                    │    │
│  │ - CORS Configuration                              │    │
│  │ - Input Validation (Joi/express-validator)        │    │
│  │ - SQL Injection Prevention (Parameterized Queries)│    │
│  │ - XSS Prevention (Content Security Policy)        │    │
│  └───────────────────────────────────────────────────┘    │
│                                                             │
│  Layer 3: Authentication & Authorization                    │
│  ┌───────────────────────────────────────────────────┐    │
│  │ - JWT with RS256 Algorithm                        │    │
│  │ - Bcrypt Password Hashing (12 rounds)             │    │
│  │ - Refresh Token Rotation                          │    │
│  │ - Token Blacklisting (Redis)                      │    │
│  └───────────────────────────────────────────────────┘    │
│                                                             │
│  Layer 4: Data Security                                    │
│  ┌───────────────────────────────────────────────────┐    │
│  │ - Database Encryption at Rest                     │    │
│  │ - Sensitive Data Masking                          │    │
│  │ - Audit Logging                                   │    │
│  └───────────────────────────────────────────────────┘    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 Security Implementations

#### Helmet Configuration
```javascript
helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
})
```

#### Rate Limiting Strategy
- Global: 100 requests per 15 minutes per IP
- Auth endpoints: 5 login attempts per 15 minutes per IP
- API endpoints: 1000 requests per hour per user

#### Password Policy
- Minimum 8 characters
- Must contain: uppercase, lowercase, number, special character
- Hashed using bcrypt with 12 rounds
- No password reuse (last 5 passwords)

## 5. API Design

### 5.1 RESTful Endpoint Structure

```
/api/v1/
├── /auth
│   ├── POST   /register      - Register new user
│   ├── POST   /login         - Login user
│   ├── POST   /logout        - Logout user
│   ├── POST   /refresh       - Refresh access token
│   └── POST   /verify-email  - Verify email address
│
├── /users
│   ├── GET    /              - List users (admin)
│   ├── GET    /:id           - Get user by ID
│   ├── GET    /me            - Get current user
│   ├── PATCH  /me            - Update current user
│   ├── DELETE /me            - Delete current user
│   └── PATCH  /:id/activate  - Activate/deactivate user (admin)
│
└── /resources
    ├── GET    /              - List user's resources
    ├── POST   /              - Create resource
    ├── GET    /:id           - Get resource by ID
    ├── PATCH  /:id           - Update resource
    └── DELETE /:id           - Delete resource
```

### 5.2 Response Format Standard

```json
{
  "success": true,
  "data": {
    // Response payload
  },
  "meta": {
    "timestamp": "2025-11-26T02:42:00Z",
    "requestId": "uuid-v4",
    "version": "1.0.0"
  }
}
```

Error Response:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": []
  },
  "meta": {
    "timestamp": "2025-11-26T02:42:00Z",
    "requestId": "uuid-v4"
  }
}
```

## 6. Scalability & Performance

### 6.1 Performance Optimizations

- **Database Connection Pooling**: Min 2, Max 10 connections
- **Query Optimization**: Indexed columns, N+1 query prevention
- **Caching Strategy**: Redis for session data and blacklisted tokens
- **Compression**: Gzip compression for responses
- **Pagination**: Limit/offset with max 100 items per page

### 6.2 Monitoring & Observability

```
┌─────────────────────────────────────────────────────────────┐
│                    OBSERVABILITY STACK                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Logging (Winston)                                         │
│  ┌───────────────────────────────────────────────────┐    │
│  │ - Structured JSON logs                            │    │
│  │ - Log levels: error, warn, info, debug            │    │
│  │ - Request/response logging                        │    │
│  │ - Correlation IDs                                 │    │
│  └───────────────────────────────────────────────────┘    │
│                                                             │
│  Metrics (Prometheus)                                      │
│  ┌───────────────────────────────────────────────────┐    │
│  │ - Request latency                                 │    │
│  │ - Error rates                                     │    │
│  │ - Active connections                              │    │
│  │ - Database query time                             │    │
│  └───────────────────────────────────────────────────┘    │
│                                                             │
│  Health Checks                                             │
│  ┌───────────────────────────────────────────────────┐    │
│  │ - /health - Application status                    │    │
│  │ - /health/db - Database connectivity              │    │
│  │ - /health/cache - Redis connectivity              │    │
│  └───────────────────────────────────────────────────┘    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## 7. Deployment Architecture

### 7.1 Environment Configuration

```
Development → Staging → Production

Each environment has:
- Separate database instances
- Environment-specific secrets
- Different rate limits
- Isolated Redis instances
```

### 7.2 Infrastructure Components

```
┌─────────────────────────────────────────────────────────────┐
│                    PRODUCTION SETUP                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Load Balancer (NGINX)                                     │
│         │                                                   │
│         ├──> API Server 1 (Node.js + Express)              │
│         ├──> API Server 2 (Node.js + Express)              │
│         └──> API Server N (Node.js + Express)              │
│                    │                                        │
│                    ├──> PostgreSQL (Primary)                │
│                    │    └─> PostgreSQL (Replica)            │
│                    │                                        │
│                    └──> Redis (Session/Cache)               │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## 8. Error Handling Strategy

### 8.1 Error Categories

1. **Validation Errors** (400)
   - Input validation failures
   - Schema validation errors

2. **Authentication Errors** (401)
   - Invalid credentials
   - Expired tokens
   - Missing authentication

3. **Authorization Errors** (403)
   - Insufficient permissions
   - Resource access denied

4. **Not Found Errors** (404)
   - Resource not found
   - Endpoint not found

5. **Server Errors** (500)
   - Database connection failures
   - Unhandled exceptions
   - External service failures

### 8.2 Error Handling Flow

```
Request → Validation → Business Logic → Database
   │           │              │             │
   └───────────┴──────────────┴─────────────┘
                      │
                  Error Handler
                      │
              ┌───────┴────────┐
              │                │
         Log Error      Format Response
              │                │
              └───────┬────────┘
                      │
                 Send Response
```

## 9. Testing Strategy

### 9.1 Test Pyramid

```
                    ▲
                   ╱ ╲
                  ╱ E2E╲          - End-to-end tests (10%)
                 ╱ Tests╲         - Full API workflow tests
                ╱─────────╲
               ╱Integration╲      - Integration tests (30%)
              ╱    Tests    ╲     - API endpoint tests
             ╱───────────────╲    - Database integration
            ╱   Unit Tests    ╲   - Unit tests (60%)
           ╱─────────────────── ╲ - Service layer tests
          ╱                      ╲- Utility function tests
         ──────────────────────────
```

### 9.2 Test Coverage Goals

- Unit Tests: 80% minimum
- Integration Tests: 70% minimum
- E2E Tests: Critical paths only
- Overall: 75% minimum

## 10. Architecture Decision Records (ADRs)

### ADR-001: JWT Authentication
**Decision**: Use JWT with refresh token rotation
**Rationale**: Stateless authentication, scalable, industry standard
**Consequences**: Need Redis for token blacklisting

### ADR-002: PostgreSQL Database
**Decision**: Use PostgreSQL over MongoDB
**Rationale**: Relational data model, ACID compliance, better for authentication
**Consequences**: Requires schema migrations

### ADR-003: Layered Architecture
**Decision**: Implement strict layered architecture
**Rationale**: Separation of concerns, testability, maintainability
**Consequences**: More boilerplate code, but better organization

### ADR-004: Express.js Framework
**Decision**: Use Express.js over Fastify/Koa
**Rationale**: Mature ecosystem, extensive middleware, team familiarity
**Consequences**: Not the fastest, but most reliable

### ADR-005: Bcrypt for Password Hashing
**Decision**: Use bcrypt with 12 rounds
**Rationale**: Industry standard, configurable work factor, battle-tested
**Consequences**: Slower than alternatives, but more secure

## 11. Security Considerations

### 11.1 OWASP Top 10 Mitigation

1. **Injection**: Parameterized queries, input validation
2. **Broken Authentication**: JWT best practices, secure session management
3. **Sensitive Data Exposure**: Encryption at rest/transit, no PII in logs
4. **XML External Entities**: N/A (JSON only)
5. **Broken Access Control**: Role-based access control, ownership checks
6. **Security Misconfiguration**: Helmet.js, secure defaults
7. **XSS**: Content Security Policy, input sanitization
8. **Insecure Deserialization**: Validate all inputs, strict typing
9. **Known Vulnerabilities**: Regular dependency updates, npm audit
10. **Insufficient Logging**: Comprehensive logging, monitoring

### 11.2 Data Privacy Compliance

- GDPR: User data deletion, data export, consent tracking
- Data minimization: Collect only necessary data
- Audit logging: Track all data access and modifications
- Data retention: Automatic cleanup of old refresh tokens

## 12. Future Enhancements

### Phase 2 Features
- Multi-factor authentication (TOTP)
- OAuth2 social login
- API key authentication
- WebSocket support for real-time features

### Phase 3 Features
- GraphQL API alongside REST
- Microservices architecture
- Event-driven architecture with message queues
- Advanced analytics and reporting

## 13. Glossary

- **JWT**: JSON Web Token - compact, URL-safe token format
- **CORS**: Cross-Origin Resource Sharing
- **ACID**: Atomicity, Consistency, Isolation, Durability
- **ORM**: Object-Relational Mapping
- **XSS**: Cross-Site Scripting
- **OWASP**: Open Web Application Security Project
- **TLS**: Transport Layer Security
- **DDoS**: Distributed Denial of Service

---

**Document Version**: 1.0.0
**Last Updated**: 2025-11-26
**Author**: System Architect Agent
**Status**: Final
