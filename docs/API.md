# REST API Reference Documentation

## Overview

This REST API provides secure user authentication and resource management with JWT-based authentication.

**Base URL**: `http://localhost:3000/api`

**Version**: 1.0.0

---

## Table of Contents

1. [Authentication Endpoints](#authentication-endpoints)
2. [User Endpoints](#user-endpoints)
3. [Protected Resource Endpoints](#protected-resource-endpoints)
4. [Error Responses](#error-responses)
5. [Rate Limiting](#rate-limiting)

---

## Authentication Endpoints

### Register User

Create a new user account.

**Endpoint**: `POST /api/auth/register`

**Authentication**: Not required

**Request Body**:
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```

**Success Response** (201 Created):
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid-v4-string",
      "username": "johndoe",
      "email": "john@example.com",
      "createdAt": "2025-11-26T02:42:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Example - cURL**:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "email": "john@example.com",
    "password": "SecurePassword123!"
  }'
```

**Example - JavaScript (Fetch)**:
```javascript
const response = await fetch('http://localhost:3000/api/auth/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    username: 'johndoe',
    email: 'john@example.com',
    password: 'SecurePassword123!'
  })
});

const data = await response.json();
console.log(data);
```

**Example - JavaScript (Axios)**:
```javascript
const axios = require('axios');

const response = await axios.post('http://localhost:3000/api/auth/register', {
  username: 'johndoe',
  email: 'john@example.com',
  password: 'SecurePassword123!'
});

console.log(response.data);
```

**Example - Python**:
```python
import requests

response = requests.post('http://localhost:3000/api/auth/register', json={
    'username': 'johndoe',
    'email': 'john@example.com',
    'password': 'SecurePassword123!'
})

print(response.json())
```

**Validation Rules**:
- `username`: 3-30 characters, alphanumeric and underscores only
- `email`: Valid email format
- `password`: Minimum 8 characters, must contain uppercase, lowercase, number, and special character

**Error Responses**:
- `400 Bad Request`: Validation errors or missing fields
- `409 Conflict`: Username or email already exists
- `500 Internal Server Error`: Server error

---

### Login User

Authenticate and receive access token.

**Endpoint**: `POST /api/auth/login`

**Authentication**: Not required

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid-v4-string",
      "username": "johndoe",
      "email": "john@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "24h"
  }
}
```

**Example - cURL**:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePassword123!"
  }'
```

**Example - JavaScript**:
```javascript
const response = await fetch('http://localhost:3000/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'john@example.com',
    password: 'SecurePassword123!'
  })
});

const { data } = await response.json();
// Store token for future requests
localStorage.setItem('authToken', data.token);
```

**Error Responses**:
- `400 Bad Request`: Missing email or password
- `401 Unauthorized`: Invalid credentials
- `429 Too Many Requests`: Rate limit exceeded (max 5 attempts per 15 minutes)
- `500 Internal Server Error`: Server error

---

### Refresh Token

Get a new access token using refresh token.

**Endpoint**: `POST /api/auth/refresh`

**Authentication**: Required (Refresh Token)

**Request Headers**:
```
Authorization: Bearer {refresh_token}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "24h"
  }
}
```

**Example - cURL**:
```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Authorization: Bearer {your_refresh_token}"
```

---

### Logout

Invalidate current session token.

**Endpoint**: `POST /api/auth/logout`

**Authentication**: Required

**Request Headers**:
```
Authorization: Bearer {access_token}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Example - cURL**:
```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Authorization: Bearer {your_access_token}"
```

---

## User Endpoints

### Get Current User Profile

Retrieve authenticated user's profile information.

**Endpoint**: `GET /api/users/me`

**Authentication**: Required

**Request Headers**:
```
Authorization: Bearer {access_token}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid-v4-string",
      "username": "johndoe",
      "email": "john@example.com",
      "createdAt": "2025-11-26T02:42:00.000Z",
      "updatedAt": "2025-11-26T02:42:00.000Z"
    }
  }
}
```

**Example - cURL**:
```bash
curl -X GET http://localhost:3000/api/users/me \
  -H "Authorization: Bearer {your_access_token}"
```

**Example - JavaScript**:
```javascript
const token = localStorage.getItem('authToken');

const response = await fetch('http://localhost:3000/api/users/me', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const data = await response.json();
console.log(data.data.user);
```

**Error Responses**:
- `401 Unauthorized`: Missing or invalid token
- `500 Internal Server Error`: Server error

---

### Update User Profile

Update authenticated user's profile information.

**Endpoint**: `PUT /api/users/me`

**Authentication**: Required

**Request Headers**:
```
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request Body**:
```json
{
  "username": "johndoe_updated",
  "email": "newemail@example.com"
}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "id": "uuid-v4-string",
      "username": "johndoe_updated",
      "email": "newemail@example.com",
      "updatedAt": "2025-11-26T03:00:00.000Z"
    }
  }
}
```

**Example - cURL**:
```bash
curl -X PUT http://localhost:3000/api/users/me \
  -H "Authorization: Bearer {your_access_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe_updated",
    "email": "newemail@example.com"
  }'
```

**Error Responses**:
- `400 Bad Request`: Validation errors
- `401 Unauthorized`: Missing or invalid token
- `409 Conflict`: Username or email already taken
- `500 Internal Server Error`: Server error

---

### Change Password

Change authenticated user's password.

**Endpoint**: `PUT /api/users/me/password`

**Authentication**: Required

**Request Headers**:
```
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request Body**:
```json
{
  "currentPassword": "SecurePassword123!",
  "newPassword": "NewSecurePassword456!"
}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

**Example - cURL**:
```bash
curl -X PUT http://localhost:3000/api/users/me/password \
  -H "Authorization: Bearer {your_access_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "currentPassword": "SecurePassword123!",
    "newPassword": "NewSecurePassword456!"
  }'
```

**Error Responses**:
- `400 Bad Request`: Validation errors
- `401 Unauthorized`: Current password incorrect or missing token
- `500 Internal Server Error`: Server error

---

### Delete User Account

Delete authenticated user's account (soft delete).

**Endpoint**: `DELETE /api/users/me`

**Authentication**: Required

**Request Headers**:
```
Authorization: Bearer {access_token}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Account deleted successfully"
}
```

**Example - cURL**:
```bash
curl -X DELETE http://localhost:3000/api/users/me \
  -H "Authorization: Bearer {your_access_token}"
```

**Error Responses**:
- `401 Unauthorized`: Missing or invalid token
- `500 Internal Server Error`: Server error

---

## Protected Resource Endpoints

### Get All Resources

Retrieve paginated list of resources.

**Endpoint**: `GET /api/resources`

**Authentication**: Required

**Query Parameters**:
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)
- `sort` (optional): Sort field (default: createdAt)
- `order` (optional): Sort order - `asc` or `desc` (default: desc)

**Request Headers**:
```
Authorization: Bearer {access_token}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "resources": [
      {
        "id": "resource-uuid-1",
        "title": "Resource Title",
        "description": "Resource description",
        "userId": "user-uuid",
        "createdAt": "2025-11-26T02:42:00.000Z",
        "updatedAt": "2025-11-26T02:42:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 50,
      "itemsPerPage": 10
    }
  }
}
```

**Example - cURL**:
```bash
curl -X GET "http://localhost:3000/api/resources?page=1&limit=10&sort=createdAt&order=desc" \
  -H "Authorization: Bearer {your_access_token}"
```

**Example - JavaScript**:
```javascript
const token = localStorage.getItem('authToken');
const params = new URLSearchParams({
  page: 1,
  limit: 10,
  sort: 'createdAt',
  order: 'desc'
});

const response = await fetch(`http://localhost:3000/api/resources?${params}`, {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const data = await response.json();
```

---

### Get Single Resource

Retrieve a specific resource by ID.

**Endpoint**: `GET /api/resources/:id`

**Authentication**: Required

**URL Parameters**:
- `id`: Resource UUID

**Request Headers**:
```
Authorization: Bearer {access_token}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "resource": {
      "id": "resource-uuid-1",
      "title": "Resource Title",
      "description": "Resource description",
      "userId": "user-uuid",
      "createdAt": "2025-11-26T02:42:00.000Z",
      "updatedAt": "2025-11-26T02:42:00.000Z"
    }
  }
}
```

**Example - cURL**:
```bash
curl -X GET http://localhost:3000/api/resources/resource-uuid-1 \
  -H "Authorization: Bearer {your_access_token}"
```

**Error Responses**:
- `401 Unauthorized`: Missing or invalid token
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

### Create Resource

Create a new resource.

**Endpoint**: `POST /api/resources`

**Authentication**: Required

**Request Headers**:
```
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request Body**:
```json
{
  "title": "New Resource",
  "description": "Detailed description of the resource"
}
```

**Success Response** (201 Created):
```json
{
  "success": true,
  "message": "Resource created successfully",
  "data": {
    "resource": {
      "id": "resource-uuid-1",
      "title": "New Resource",
      "description": "Detailed description of the resource",
      "userId": "user-uuid",
      "createdAt": "2025-11-26T02:42:00.000Z",
      "updatedAt": "2025-11-26T02:42:00.000Z"
    }
  }
}
```

**Example - cURL**:
```bash
curl -X POST http://localhost:3000/api/resources \
  -H "Authorization: Bearer {your_access_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Resource",
    "description": "Detailed description of the resource"
  }'
```

**Error Responses**:
- `400 Bad Request`: Validation errors
- `401 Unauthorized`: Missing or invalid token
- `500 Internal Server Error`: Server error

---

### Update Resource

Update an existing resource.

**Endpoint**: `PUT /api/resources/:id`

**Authentication**: Required (must be resource owner)

**URL Parameters**:
- `id`: Resource UUID

**Request Headers**:
```
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request Body**:
```json
{
  "title": "Updated Resource Title",
  "description": "Updated description"
}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Resource updated successfully",
  "data": {
    "resource": {
      "id": "resource-uuid-1",
      "title": "Updated Resource Title",
      "description": "Updated description",
      "userId": "user-uuid",
      "createdAt": "2025-11-26T02:42:00.000Z",
      "updatedAt": "2025-11-26T03:15:00.000Z"
    }
  }
}
```

**Example - cURL**:
```bash
curl -X PUT http://localhost:3000/api/resources/resource-uuid-1 \
  -H "Authorization: Bearer {your_access_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Resource Title",
    "description": "Updated description"
  }'
```

**Error Responses**:
- `400 Bad Request`: Validation errors
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: Not the resource owner
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

### Delete Resource

Delete a resource.

**Endpoint**: `DELETE /api/resources/:id`

**Authentication**: Required (must be resource owner)

**URL Parameters**:
- `id`: Resource UUID

**Request Headers**:
```
Authorization: Bearer {access_token}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

**Example - cURL**:
```bash
curl -X DELETE http://localhost:3000/api/resources/resource-uuid-1 \
  -H "Authorization: Bearer {your_access_token}"
```

**Error Responses**:
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: Not the resource owner
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": [] // Optional validation errors
  }
}
```

### Common HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Validation errors or malformed request |
| 401 | Unauthorized - Missing or invalid authentication token |
| 403 | Forbidden - Authenticated but not authorized |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Duplicate resource (e.g., username/email) |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Server-side error |

### Error Codes

| Error Code | Description |
|------------|-------------|
| `VALIDATION_ERROR` | Request validation failed |
| `AUTHENTICATION_FAILED` | Invalid credentials |
| `INVALID_TOKEN` | Token is invalid or expired |
| `TOKEN_EXPIRED` | Token has expired |
| `UNAUTHORIZED` | Missing authentication |
| `FORBIDDEN` | Insufficient permissions |
| `NOT_FOUND` | Resource not found |
| `DUPLICATE_ENTRY` | Resource already exists |
| `RATE_LIMIT_EXCEEDED` | Too many requests |
| `INTERNAL_ERROR` | Server error |

### Example Error Responses

**Validation Error (400)**:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      },
      {
        "field": "password",
        "message": "Password must be at least 8 characters"
      }
    ]
  }
}
```

**Authentication Failed (401)**:
```json
{
  "success": false,
  "error": {
    "code": "AUTHENTICATION_FAILED",
    "message": "Invalid email or password"
  }
}
```

**Token Expired (401)**:
```json
{
  "success": false,
  "error": {
    "code": "TOKEN_EXPIRED",
    "message": "Authentication token has expired. Please login again."
  }
}
```

**Forbidden (403)**:
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "You don't have permission to access this resource"
  }
}
```

**Not Found (404)**:
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Resource not found"
  }
}
```

**Rate Limit Exceeded (429)**:
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Please try again in 15 minutes.",
    "retryAfter": 900
  }
}
```

---

## Rate Limiting

The API implements rate limiting to prevent abuse:

### Limits

| Endpoint Pattern | Limit | Window |
|-----------------|-------|--------|
| `POST /api/auth/login` | 5 requests | 15 minutes |
| `POST /api/auth/register` | 3 requests | 1 hour |
| All other endpoints | 100 requests | 15 minutes |

### Rate Limit Headers

All responses include rate limit information in headers:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1732589520
```

- `X-RateLimit-Limit`: Maximum requests allowed in the window
- `X-RateLimit-Remaining`: Requests remaining in current window
- `X-RateLimit-Reset`: Unix timestamp when the limit resets

### Handling Rate Limits

When rate limited, implement exponential backoff:

```javascript
async function makeRequestWithRetry(url, options, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    const response = await fetch(url, options);

    if (response.status === 429) {
      const retryAfter = parseInt(response.headers.get('X-RateLimit-Reset'));
      const waitTime = (retryAfter - Date.now() / 1000) * 1000;

      console.log(`Rate limited. Waiting ${waitTime}ms before retry...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      continue;
    }

    return response;
  }

  throw new Error('Max retries exceeded');
}
```

---

## Security Considerations

1. **Always use HTTPS in production** - Never transmit tokens over HTTP
2. **Store tokens securely** - Use secure, httpOnly cookies or secure storage
3. **Implement CORS properly** - Configure allowed origins
4. **Validate all inputs** - Never trust client data
5. **Use strong passwords** - Enforce password complexity requirements
6. **Rotate tokens regularly** - Implement token refresh mechanism
7. **Monitor for suspicious activity** - Track failed login attempts
8. **Keep dependencies updated** - Regularly update packages

---

## Pagination

List endpoints support pagination with these query parameters:

- `page`: Page number (1-indexed)
- `limit`: Items per page (max 100)
- `sort`: Field to sort by
- `order`: `asc` or `desc`

**Example**:
```bash
curl "http://localhost:3000/api/resources?page=2&limit=20&sort=title&order=asc" \
  -H "Authorization: Bearer {token}"
```

---

## Versioning

The API uses URL versioning. Current version is `v1`.

Future versions will be available at:
- `/api/v2/...`
- `/api/v3/...`

---

## Support

For issues, questions, or feature requests:
- GitHub Issues: [Project Repository](https://github.com/yourusername/project)
- Email: support@example.com
- Documentation: [Full Documentation](https://docs.example.com)
