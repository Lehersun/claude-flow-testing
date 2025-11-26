# Authentication Guide

This guide explains how authentication works in the REST API, including registration, login, token management, and security best practices.

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication Flow](#authentication-flow)
3. [Registration](#registration)
4. [Login](#login)
5. [Using Access Tokens](#using-access-tokens)
6. [Token Refresh](#token-refresh)
7. [Logout](#logout)
8. [Password Management](#password-management)
9. [Security Best Practices](#security-best-practices)
10. [Common Scenarios](#common-scenarios)
11. [Troubleshooting](#troubleshooting)

---

## Overview

This API uses **JWT (JSON Web Tokens)** for authentication. The authentication system provides:

- **Stateless authentication** - No server-side session storage
- **Access tokens** - Short-lived tokens for API access (24 hours)
- **Refresh tokens** - Long-lived tokens for obtaining new access tokens (7 days)
- **Secure password hashing** - Bcrypt with configurable salt rounds
- **Rate limiting** - Protection against brute force attacks

### Key Concepts

- **Access Token**: Used to authenticate API requests (expires in 24 hours)
- **Refresh Token**: Used to obtain new access tokens (expires in 7 days)
- **Bearer Authentication**: Tokens are sent in the `Authorization` header
- **Password Hashing**: Passwords are hashed using bcrypt before storage

---

## Authentication Flow

```
┌─────────┐                                           ┌─────────┐
│ Client  │                                           │  Server │
└────┬────┘                                           └────┬────┘
     │                                                      │
     │  1. POST /api/auth/register                         │
     │  { username, email, password }                      │
     ├────────────────────────────────────────────────────>│
     │                                                      │
     │                                     2. Hash password │
     │                                     3. Create user   │
     │                                     4. Generate JWT  │
     │                                                      │
     │  5. Return { user, token, refreshToken }            │
     │<────────────────────────────────────────────────────┤
     │                                                      │
     │  6. Store tokens securely                           │
     │                                                      │
     │  7. GET /api/users/me                               │
     │  Authorization: Bearer {access_token}               │
     ├────────────────────────────────────────────────────>│
     │                                                      │
     │                                     8. Verify token  │
     │                                     9. Decode user   │
     │                                                      │
     │  10. Return user data                               │
     │<────────────────────────────────────────────────────┤
     │                                                      │
```

---

## Registration

### Creating a New Account

**Endpoint**: `POST /api/auth/register`

**Request**:
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```

**Response**:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "username": "johndoe",
      "email": "john@example.com",
      "createdAt": "2025-11-26T02:42:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Password Requirements

Passwords must meet these criteria:

- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (!@#$%^&*()_+-=[]{}|;:,.<>?)

**Examples**:
- Valid: `Password123!`, `MyP@ssw0rd`, `Secure#2025`
- Invalid: `password` (no uppercase, number, special char)
- Invalid: `PASSWORD123!` (no lowercase)
- Invalid: `Pass1!` (too short)

### Username Requirements

- 3-30 characters
- Alphanumeric and underscores only
- No spaces or special characters
- Must be unique

### Email Requirements

- Valid email format
- Must be unique
- Case-insensitive

### Example Implementation

**JavaScript (Browser)**:
```javascript
async function registerUser(username, email, password) {
  try {
    const response = await fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error.message);
    }

    // Store tokens securely
    localStorage.setItem('accessToken', data.data.token);
    localStorage.setItem('refreshToken', data.data.refreshToken);

    return data.data.user;
  } catch (error) {
    console.error('Registration failed:', error.message);
    throw error;
  }
}
```

**Node.js**:
```javascript
const axios = require('axios');

async function registerUser(username, email, password) {
  try {
    const response = await axios.post('http://localhost:3000/api/auth/register', {
      username,
      email,
      password
    });

    // Store tokens in environment or secure storage
    process.env.ACCESS_TOKEN = response.data.data.token;
    process.env.REFRESH_TOKEN = response.data.data.refreshToken;

    return response.data.data.user;
  } catch (error) {
    console.error('Registration failed:', error.response.data.error.message);
    throw error;
  }
}
```

---

## Login

### Authenticating Existing User

**Endpoint**: `POST /api/auth/login`

**Request**:
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "username": "johndoe",
      "email": "john@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "24h"
  }
}
```

### Rate Limiting

Login endpoint is protected by rate limiting:

- **5 attempts per 15 minutes** per IP address
- After limit exceeded, wait 15 minutes before retrying
- Prevents brute force attacks

**Rate Limit Response (429)**:
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many login attempts. Please try again in 15 minutes.",
    "retryAfter": 900
  }
}
```

### Example Implementation

**JavaScript with Error Handling**:
```javascript
async function loginUser(email, password) {
  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 429) {
        // Handle rate limiting
        const retryAfter = data.error.retryAfter || 900;
        throw new Error(`Too many attempts. Retry in ${retryAfter} seconds`);
      }
      throw new Error(data.error.message);
    }

    // Store tokens
    localStorage.setItem('accessToken', data.data.token);
    localStorage.setItem('refreshToken', data.data.refreshToken);

    // Store token expiry
    const expiryTime = Date.now() + (24 * 60 * 60 * 1000); // 24 hours
    localStorage.setItem('tokenExpiry', expiryTime);

    return data.data.user;
  } catch (error) {
    console.error('Login failed:', error.message);
    throw error;
  }
}
```

---

## Using Access Tokens

### Sending Tokens in Requests

All protected endpoints require the access token in the `Authorization` header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Example Requests

**cURL**:
```bash
curl -X GET http://localhost:3000/api/users/me \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**JavaScript (Fetch)**:
```javascript
const token = localStorage.getItem('accessToken');

const response = await fetch('http://localhost:3000/api/users/me', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const data = await response.json();
```

**JavaScript (Axios)**:
```javascript
const axios = require('axios');

// Set default authorization header
axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

// Make requests
const response = await axios.get('http://localhost:3000/api/users/me');
console.log(response.data);
```

**Axios Interceptor (Recommended)**:
```javascript
// Automatically add token to all requests
axios.interceptors.request.use(
  config => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);
```

### Token Payload Structure

When decoded, the JWT contains:

```json
{
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "email": "john@example.com",
  "iat": 1732589520,  // Issued at (Unix timestamp)
  "exp": 1732675920   // Expires at (Unix timestamp)
}
```

**Note**: Never decode tokens on the client for security decisions. Always validate on the server.

---

## Token Refresh

### Why Refresh Tokens?

Access tokens expire after 24 hours for security. Refresh tokens allow obtaining new access tokens without requiring users to login again.

### Refresh Flow

**Endpoint**: `POST /api/auth/refresh`

**Request Headers**:
```
Authorization: Bearer {refresh_token}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "24h"
  }
}
```

### Automatic Token Refresh

**Implementation with Axios**:
```javascript
// Axios response interceptor for automatic token refresh
axios.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;

    // If access token expired
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Get new access token using refresh token
        const refreshToken = localStorage.getItem('refreshToken');

        const response = await axios.post(
          'http://localhost:3000/api/auth/refresh',
          {},
          {
            headers: { Authorization: `Bearer ${refreshToken}` }
          }
        );

        const newAccessToken = response.data.data.token;

        // Store new access token
        localStorage.setItem('accessToken', newAccessToken);

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axios(originalRequest);
      } catch (refreshError) {
        // Refresh failed - redirect to login
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
```

### Proactive Token Refresh

Refresh token before it expires:

```javascript
function scheduleTokenRefresh() {
  const tokenExpiry = localStorage.getItem('tokenExpiry');
  const expiryTime = parseInt(tokenExpiry);
  const currentTime = Date.now();

  // Refresh 5 minutes before expiry
  const refreshTime = expiryTime - (5 * 60 * 1000);
  const timeUntilRefresh = refreshTime - currentTime;

  if (timeUntilRefresh > 0) {
    setTimeout(async () => {
      try {
        await refreshAccessToken();
        scheduleTokenRefresh(); // Schedule next refresh
      } catch (error) {
        console.error('Token refresh failed:', error);
        // Redirect to login
      }
    }, timeUntilRefresh);
  }
}

async function refreshAccessToken() {
  const refreshToken = localStorage.getItem('refreshToken');

  const response = await fetch('http://localhost:3000/api/auth/refresh', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${refreshToken}`
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error('Token refresh failed');
  }

  localStorage.setItem('accessToken', data.data.token);

  const expiryTime = Date.now() + (24 * 60 * 60 * 1000);
  localStorage.setItem('tokenExpiry', expiryTime);
}
```

---

## Logout

### Invalidating Sessions

**Endpoint**: `POST /api/auth/logout`

**Request Headers**:
```
Authorization: Bearer {access_token}
```

**Response**:
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### Implementation

```javascript
async function logout() {
  try {
    const token = localStorage.getItem('accessToken');

    await fetch('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    // Clear stored tokens
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('tokenExpiry');

    // Redirect to login page
    window.location.href = '/login';
  } catch (error) {
    console.error('Logout failed:', error);
    // Clear tokens anyway
    localStorage.clear();
  }
}
```

---

## Password Management

### Change Password

**Endpoint**: `PUT /api/users/me/password`

**Request**:
```json
{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewSecurePassword456!"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

**Best Practices**:
- Always verify current password
- Enforce password strength requirements
- Invalidate all existing tokens after password change
- Send email notification to user

### Password Reset (Future Enhancement)

For production, implement password reset flow:

1. User requests password reset with email
2. Server sends reset token via email (expires in 1 hour)
3. User clicks link and provides new password
4. Server validates token and updates password
5. All sessions are invalidated

---

## Security Best Practices

### 1. Token Storage

**Browser/Frontend**:

**DO**:
- Use `httpOnly` cookies (best for web apps)
- Use `sessionStorage` for single-tab sessions
- Use `localStorage` with XSS protection

**DON'T**:
- Store in plain cookies (vulnerable to CSRF)
- Store in URL parameters
- Store in global variables

**Secure Cookie Implementation** (Server):
```javascript
// Set token as httpOnly cookie
res.cookie('accessToken', token, {
  httpOnly: true,      // Not accessible via JavaScript
  secure: true,        // HTTPS only
  sameSite: 'strict',  // CSRF protection
  maxAge: 24 * 60 * 60 * 1000  // 24 hours
});
```

### 2. HTTPS Only

**NEVER** use HTTP in production:

```javascript
// Redirect HTTP to HTTPS
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production' && !req.secure) {
    return res.redirect('https://' + req.headers.host + req.url);
  }
  next();
});
```

### 3. Token Expiration

Use short-lived access tokens:

```javascript
// 24 hours for access token
const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });

// 7 days for refresh token
const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '7d' });
```

### 4. Secure Password Hashing

```javascript
const bcrypt = require('bcrypt');

// Hash password before storing
const saltRounds = 10; // Configurable via BCRYPT_SALT_ROUNDS
const hashedPassword = await bcrypt.hash(password, saltRounds);

// Verify password during login
const isValid = await bcrypt.compare(password, hashedPassword);
```

### 5. Input Validation

Always validate and sanitize inputs:

```javascript
const { body, validationResult } = require('express-validator');

// Validation middleware
app.post('/api/auth/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/),
  body('username').isAlphanumeric().isLength({ min: 3, max: 30 })
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  // Process request...
});
```

### 6. Rate Limiting

Protect authentication endpoints:

```javascript
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many login attempts. Please try again later.'
});

app.post('/api/auth/login', loginLimiter, loginController);
```

### 7. CORS Configuration

Configure CORS properly:

```javascript
const cors = require('cors');

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,  // Allow cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### 8. Security Headers

Use helmet for security headers:

```javascript
const helmet = require('helmet');

app.use(helmet());
```

### 9. SQL Injection Prevention

Use parameterized queries:

```javascript
// DON'T: String concatenation
const query = `SELECT * FROM users WHERE email = '${email}'`; // VULNERABLE!

// DO: Parameterized query
const query = 'SELECT * FROM users WHERE email = $1';
const result = await db.query(query, [email]);
```

### 10. Error Handling

Don't leak sensitive information:

```javascript
// Production error handler
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(err.status || 500).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: process.env.NODE_ENV === 'production'
        ? 'An error occurred'
        : err.message
    }
  });
});
```

---

## Common Scenarios

### Scenario 1: First-Time User

```javascript
// 1. Register
const user = await registerUser('johndoe', 'john@example.com', 'Password123!');

// 2. Tokens are automatically stored
// 3. Redirect to dashboard
window.location.href = '/dashboard';
```

### Scenario 2: Returning User

```javascript
// 1. Login
const user = await loginUser('john@example.com', 'Password123!');

// 2. Schedule token refresh
scheduleTokenRefresh();

// 3. Access protected resources
const profile = await getUserProfile();
```

### Scenario 3: Token Expired

```javascript
// Automatic handling with interceptor
axios.interceptors.response.use(
  response => response,
  async error => {
    if (error.response.status === 401) {
      // Try to refresh
      await refreshAccessToken();
      // Retry request
      return axios(error.config);
    }
    return Promise.reject(error);
  }
);
```

### Scenario 4: User Logs Out

```javascript
// 1. Call logout endpoint
await logout();

// 2. Clear all client storage
localStorage.clear();
sessionStorage.clear();

// 3. Redirect to login
window.location.href = '/login';
```

---

## Troubleshooting

### Token Invalid Error

**Problem**: `401 Unauthorized - Invalid token`

**Solutions**:
1. Check token format: `Bearer <token>`
2. Verify JWT_SECRET matches between server instances
3. Check token hasn't expired
4. Ensure token is complete (not truncated)

### Token Expired Error

**Problem**: `401 Unauthorized - Token expired`

**Solutions**:
1. Implement automatic token refresh
2. Use refresh token to get new access token
3. Redirect to login if refresh fails

### CORS Error

**Problem**: `CORS policy: No 'Access-Control-Allow-Origin' header`

**Solutions**:
1. Configure CORS on server
2. Include credentials in requests if using cookies
3. Check frontend and backend URLs match CORS config

### Rate Limit Error

**Problem**: `429 Too Many Requests`

**Solutions**:
1. Wait for rate limit window to reset
2. Implement exponential backoff
3. Check for infinite login loops

---

## Testing Authentication

### Manual Testing

```bash
# 1. Register
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com","password":"Test123!"}' \
  | jq -r '.data.token')

# 2. Use token
curl -X GET http://localhost:3000/api/users/me \
  -H "Authorization: Bearer $TOKEN"

# 3. Refresh token
NEW_TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/refresh \
  -H "Authorization: Bearer $REFRESH_TOKEN" \
  | jq -r '.data.token')
```

### Automated Tests

```javascript
describe('Authentication', () => {
  it('should register a new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        email: 'test@example.com',
        password: 'Test123!'
      });

    expect(response.status).toBe(201);
    expect(response.body.data).toHaveProperty('token');
  });

  it('should login with valid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'Test123!'
      });

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveProperty('token');
  });
});
```

---

## Additional Resources

- [JWT.io](https://jwt.io/) - JWT debugger and documentation
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [OAuth 2.0 Specification](https://oauth.net/2/)
- [bcrypt Documentation](https://github.com/kelektiv/node.bcrypt.js)

---

**Remember**: Security is not a feature, it's a requirement. Always prioritize security in your authentication implementation.
