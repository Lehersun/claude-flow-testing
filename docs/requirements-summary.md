# REST API Requirements - Quick Reference

**Document:** Quick reference summary for development team
**Source:** Full requirements at `/Users/lehersun/Projects/claude-flow/docs/requirements.md`
**Date:** 2025-11-26

---

## Technology Stack (APPROVED)

```json
{
  "framework": "Express.js 4.18+",
  "language": "TypeScript 5.3+",
  "database": "PostgreSQL 15+",
  "orm": "TypeORM 0.3+",
  "authentication": "JWT with Refresh Tokens",
  "passwordHashing": "bcrypt (rounds: 12)",
  "validation": "express-validator",
  "testing": "Jest + Supertest",
  "logging": "Winston",
  "security": "Helmet + CORS + Rate Limiting"
}
```

---

## Authentication Flow

**Strategy:** JWT with Refresh Tokens

- **Access Token:** 15 minutes (stateless)
- **Refresh Token:** 7 days (stored, revocable)
- **Storage:** httpOnly, secure, sameSite cookies
- **Password:** bcrypt with 12 rounds

**Key Endpoints:**
```
POST /api/v1/auth/register    # Create account
POST /api/v1/auth/login       # Get tokens
POST /api/v1/auth/refresh     # Renew access token
POST /api/v1/auth/logout      # Revoke refresh token
POST /api/v1/auth/forgot-password
POST /api/v1/auth/reset-password
```

---

## Database Schema (PostgreSQL)

**Core Tables:**
1. `users` - User accounts (id, email, passwordHash, role, etc.)
2. `refresh_tokens` - Active refresh tokens (userId, token, jti, expiresAt)
3. `user_profiles` - Extended user data (userId, avatar, bio, phone)
4. `password_reset_tokens` - Password reset requests

**Key Relationships:**
- users 1:N refresh_tokens
- users 1:1 user_profiles

---

## API Design Patterns

**Style:** REST Level 2 (Resources + HTTP Verbs)
**Versioning:** URL-based (`/api/v1/`)

**HTTP Methods:**
- GET: Retrieve (200 OK)
- POST: Create (201 Created)
- PATCH: Partial update (200 OK)
- DELETE: Remove (204 No Content)

**Standard Response:**
```json
{
  "data": { ... },
  "pagination": { ... },
  "links": { ... }
}
```

**Error Response:**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [...],
    "timestamp": "2025-11-26T12:00:00Z",
    "path": "/api/v1/auth/register"
  }
}
```

---

## Security Requirements (OWASP Compliant)

**Top Priorities:**
1. JWT verification on all protected routes
2. Object-level authorization (users can only access own data)
3. Input validation (express-validator)
4. Rate limiting (5 login attempts per 15 min)
5. Security headers (Helmet)
6. CORS configuration
7. Password policies (min 8 chars, complexity)
8. Account lockout (5 failed attempts)

**Rate Limits:**
- Login: 5 per 15 min per IP
- API: 100 per 15 min per user
- Registration: 3 per hour per IP

---

## Project Structure

```
src/
├── config/         # Database, JWT, Logger configs
├── controllers/    # Request handlers
├── middleware/     # Auth, validation, errors
├── models/         # TypeORM entities
├── routes/         # API routes
├── services/       # Business logic
├── utils/          # Helpers, errors
└── types/          # TypeScript definitions

tests/
├── unit/           # Service/middleware tests
└── integration/    # API endpoint tests
```

---

## Environment Variables

**Required:**
```env
# Server
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/apidb

# JWT Secrets (min 32 chars)
JWT_ACCESS_SECRET=...
JWT_REFRESH_SECRET=...

# Security
BCRYPT_ROUNDS=12
ALLOWED_ORIGINS=http://localhost:3000
```

---

## Development Dependencies

**Core:**
```bash
npm install express typescript dotenv
npm install pg typeorm reflect-metadata
npm install jsonwebtoken bcrypt
npm install express-validator
npm install helmet cors express-rate-limit
npm install winston morgan
```

**Dev Tools:**
```bash
npm install -D @types/node @types/express
npm install -D nodemon ts-node
npm install -D jest @types/jest ts-jest supertest
npm install -D eslint prettier
```

---

## Implementation Phases

**Phase 1:** Foundation (Week 1)
- Project setup, database, basic structure

**Phase 2:** Core Auth (Week 2)
- User model, login/register, JWT

**Phase 3:** Advanced Auth (Week 3)
- Refresh tokens, password reset, email verification

**Phase 4:** User Management (Week 4)
- CRUD endpoints, profiles, RBAC

**Phase 5:** Security (Week 5)
- Rate limiting, validation, headers

**Phase 6:** Production (Week 6)
- Docs, monitoring, testing, deployment

---

## Testing Requirements

**Coverage Target:** 80%+

**Test Types:**
- **Unit Tests (80%):** Services, middleware, utilities
- **Integration Tests (15%):** API endpoints, DB operations
- **E2E Tests (5%):** Complete user flows

**Key Scenarios:**
- User registration with validation
- Login with correct/incorrect credentials
- Token refresh flow
- Protected endpoint access
- Password reset flow
- Rate limiting enforcement

---

## Performance Targets

- **Response Time P95:** < 300ms
- **Uptime:** 99.9%
- **Error Rate:** < 1%
- **Test Coverage:** > 80%

---

## Memory Keys (Coordination)

All key decisions stored in ReasoningBank for swarm coordination:

- `swarm/shared/tech-stack` - Framework and tool choices
- `swarm/shared/auth-strategy` - Authentication implementation
- `swarm/shared/api-design` - REST patterns and conventions
- `swarm/shared/security-requirements` - OWASP compliance details

---

## Next Steps for Development Team

1. **Database Architect:** Design schema, migrations, indexes
2. **Backend Coder:** Implement auth service, user service, middleware
3. **Test Engineer:** Write unit tests (80% coverage), integration tests
4. **DevOps:** Set up CI/CD, Docker, environment configs
5. **Security Reviewer:** Audit implementation against OWASP Top 10

---

## Quick Command Reference

```bash
# Setup
npm install
npm run db:migrate

# Development
npm run dev          # Start with hot reload
npm run test         # Run tests
npm run test:watch   # Watch mode
npm run lint         # Check code style
npm run typecheck    # TypeScript validation

# Production
npm run build        # Compile TypeScript
npm start            # Start production server
```

---

## Support Resources

- **Full Requirements:** `/Users/lehersun/Projects/claude-flow/docs/requirements.md`
- **Memory Store:** `.swarm/memory.db`
- **Coordination:** Check ReasoningBank for latest decisions

**Questions?** Query the coordination memory:
```bash
npx claude-flow@alpha memory search "swarm/shared/*" --namespace coordination
```

---

**Status:** Ready for Implementation ✅
**Approved:** 2025-11-26
