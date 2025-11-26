# REST API Test Suite

Comprehensive test suite for REST API with authentication, covering unit tests, integration tests, security tests, and API contract validation.

## 📋 Test Coverage

### Unit Tests
- **Authentication Middleware** (`unit/auth.middleware.test.js`)
  - JWT token validation and verification
  - Bearer token parsing
  - User data extraction
  - Error handling for invalid/expired tokens

- **Password Utilities** (`unit/password.test.js`)
  - bcrypt password hashing
  - Password comparison and validation
  - Salt round verification
  - Performance and security tests

- **JWT Utilities** (`unit/jwt.test.js`)
  - Access token generation
  - Refresh token generation
  - Token verification and expiration
  - Security against algorithm substitution

- **Validation Middleware** (`unit/validation.test.js`)
  - Registration data validation
  - Login credential validation
  - Input sanitization
  - XSS prevention

### Integration Tests
- **User Registration** (`integration/user.registration.test.js`)
  - Complete registration flow
  - Database persistence
  - Password hashing
  - Duplicate email prevention
  - Rate limiting

- **User Authentication** (`integration/user.authentication.test.js`)
  - Login/logout flows
  - Token refresh mechanism
  - Protected endpoint access
  - Session management
  - Rate limiting on auth endpoints

- **API Contracts** (`integration/api.contract.test.js`)
  - Response format validation
  - HTTP status code verification
  - Header validation (CORS, security, rate limits)
  - Pagination support
  - Error response consistency

### Security Tests
- **Injection Prevention** (`security/injection.test.js`)
  - SQL injection protection
  - NoSQL injection protection
  - Command injection prevention
  - LDAP injection prevention
  - Path traversal protection

- **XSS Prevention** (`security/xss.test.js`)
  - Stored XSS prevention
  - Reflected XSS prevention
  - DOM-based XSS prevention
  - SVG XSS prevention
  - CSS injection prevention
  - Template injection prevention

- **Rate Limiting** (`security/rate-limiting.test.js`)
  - IP-based rate limiting
  - User-based rate limiting
  - Endpoint-specific limits
  - Rate limit headers
  - Reset mechanisms

## 🚀 Running Tests

### Install Dependencies
```bash
npm install
```

### Run All Tests
```bash
npm test
```

### Run Specific Test Suites
```bash
# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration

# Security tests only
npm run test:security

# Watch mode for development
npm run test:watch
```

### Generate Coverage Report
```bash
npm run coverage
```

### CI/CD Integration
```bash
npm run test:ci
```

## 📊 Coverage Requirements

The test suite enforces the following coverage thresholds:

- **Global Coverage**: 80% (branches, functions, lines, statements)
- **Authentication Middleware**: 90% (critical security component)
- **Password Utilities**: 95% (critical security component)

## 🏗️ Test Structure

```
tests/
├── unit/                      # Unit tests
│   ├── auth.middleware.test.js
│   ├── password.test.js
│   ├── jwt.test.js
│   └── validation.test.js
├── integration/               # Integration tests
│   ├── user.registration.test.js
│   ├── user.authentication.test.js
│   └── api.contract.test.js
├── security/                  # Security tests
│   ├── injection.test.js
│   ├── xss.test.js
│   └── rate-limiting.test.js
├── fixtures/                  # Test data
│   ├── users.js
│   └── tokens.js
├── setup.js                   # Test configuration
├── package.json              # Test dependencies
├── jest.config.js            # Jest configuration
└── README.md                 # This file
```

## 🔧 Configuration

### Environment Variables
Create a `.env.test` file:
```env
NODE_ENV=test
JWT_SECRET=test-secret-key
MONGODB_URI=mongodb://localhost:27017/test
```

### Jest Configuration
The `jest.config.js` file includes:
- Coverage thresholds
- Test patterns
- Setup files
- Module mappings
- Reporters configuration

## 📝 Test Fixtures

### User Data (`fixtures/users.js`)
- Valid user templates
- Invalid user data for validation tests
- Security payloads (SQL injection, XSS, NoSQL injection)
- Helper functions for creating test users

### Token Data (`fixtures/tokens.js`)
- Valid JWT payloads
- Invalid/expired tokens
- Token generation helpers
- Refresh token utilities

## 🛡️ Security Testing

### Injection Attacks
- Tests cover SQL, NoSQL, command, LDAP, and path traversal injections
- Validates input sanitization and parameterized queries
- Ensures no sensitive data exposure in error messages

### XSS Prevention
- Tests stored, reflected, and DOM-based XSS
- Validates Content-Security-Policy headers
- Checks HTML entity escaping
- Tests SVG and CSS injection prevention

### Rate Limiting
- Validates IP-based and user-based rate limiting
- Tests rate limit headers (X-RateLimit-*)
- Verifies Retry-After headers
- Tests endpoint-specific limits

## 📈 CI/CD Integration

### GitHub Actions
A sample GitHub Actions workflow is provided (`ci.yml`):
- Runs tests on multiple Node.js versions
- Tests against MongoDB service
- Generates coverage reports
- Uploads to Codecov
- Performs security scans (npm audit, Snyk)
- Runs code quality checks (ESLint, SonarCloud)

### Pre-commit Hooks
Consider adding:
```bash
# .husky/pre-commit
npm run test:unit
npm run lint
```

## 🎯 Best Practices

1. **Test Isolation**: Each test is independent with setup/teardown
2. **Fast Execution**: Unit tests complete in <100ms each
3. **Clear Naming**: Descriptive test names explain intent
4. **AAA Pattern**: Arrange-Act-Assert structure
5. **Mock External Dependencies**: Use in-memory MongoDB for tests
6. **Custom Matchers**: Extended Jest with domain-specific matchers
7. **Comprehensive Coverage**: Edge cases, error paths, and happy paths

## 🔍 Debugging Tests

### Run Single Test File
```bash
npx jest tests/unit/auth.middleware.test.js
```

### Run Single Test
```bash
npx jest -t "should accept valid Bearer token"
```

### Debug Mode
```bash
node --inspect-brk node_modules/.bin/jest --runInBand
```

## 📚 Resources

- [Jest Documentation](https://jestjs.io/)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [API Security Best Practices](https://owasp.org/www-project-api-security/)

## 🤝 Contributing

When adding new tests:
1. Follow existing test structure and naming conventions
2. Ensure tests are isolated and repeatable
3. Add tests for both success and failure cases
4. Include edge cases and boundary conditions
5. Update fixtures if needed
6. Maintain or improve coverage thresholds
7. Document complex test scenarios

## 📄 License

This test suite is part of the REST API project.
