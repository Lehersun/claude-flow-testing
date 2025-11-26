# Claude Flow REST API

Production-ready REST API with JWT authentication built with Node.js, Express, and MongoDB.

## Features

- **JWT Authentication**: Secure access and refresh token implementation
- **Password Security**: Bcrypt hashing with configurable rounds
- **Rate Limiting**: Protection against brute force attacks
- **Input Validation**: Comprehensive request validation using express-validator
- **Security Headers**: Helmet.js for HTTP security headers
- **CORS Support**: Configurable cross-origin resource sharing
- **Error Handling**: Centralized error handling with detailed logging
- **Role-Based Access Control**: User, moderator, and admin roles
- **Account Security**: Login attempt tracking and account locking
- **Password Reset**: Secure password reset flow
- **Logging**: Winston-based logging system
- **Database**: MongoDB with Mongoose ODM

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn

### Installation

1. Clone the repository and navigate to the src directory:
```bash
cd /Users/lehersun/Projects/claude-flow/src
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=mongodb://localhost:27017/claude-flow-api
JWT_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-here
```

5. Run database migration:
```bash
npm run migrate
```

6. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication Endpoints

#### Register User
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "...",
      "email": "user@example.com",
      "username": "johndoe",
      "role": "user"
    },
    "tokens": {
      "accessToken": "eyJhbG...",
      "refreshToken": "eyJhbG...",
      "expiresIn": "15m"
    }
  }
}
```

#### Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

#### Refresh Token
```http
POST /api/v1/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "eyJhbG..."
}
```

#### Get Current User
```http
GET /api/v1/auth/me
Authorization: Bearer {accessToken}
```

#### Change Password
```http
POST /api/v1/auth/change-password
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "currentPassword": "OldPass123!",
  "newPassword": "NewPass123!"
}
```

#### Request Password Reset
```http
POST /api/v1/auth/password-reset/request
Content-Type: application/json

{
  "email": "user@example.com"
}
```

#### Reset Password
```http
POST /api/v1/auth/password-reset
Content-Type: application/json

{
  "token": "reset-token-here",
  "newPassword": "NewPass123!"
}
```

#### Logout
```http
POST /api/v1/auth/logout
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "refreshToken": "eyJhbG..."
}
```

### User Endpoints

#### Get User Profile
```http
GET /api/v1/users/profile
Authorization: Bearer {accessToken}
```

#### Update Profile
```http
PUT /api/v1/users/profile
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "username": "johndoe"
}
```

#### Delete Account
```http
DELETE /api/v1/users/account
Authorization: Bearer {accessToken}
```

#### Get All Users (Admin Only)
```http
GET /api/v1/users?page=1&limit=10&search=john&role=user
Authorization: Bearer {accessToken}
```

#### Update User Role (Admin Only)
```http
PUT /api/v1/users/:userId/role
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "role": "admin"
}
```

#### Deactivate User (Admin Only)
```http
DELETE /api/v1/users/:userId
Authorization: Bearer {accessToken}
```

## Security Features

### Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (@$!%*?&)

### Rate Limiting
- General API: 100 requests per 15 minutes
- Authentication endpoints: 5 requests per 15 minutes
- Password reset: 3 requests per hour

### Account Locking
- Account locked after 5 failed login attempts
- Lock duration: 15 minutes (configurable)
- Automatic unlock after lock period expires

### Security Headers
- Helmet.js for security headers
- CORS protection
- XSS protection
- Content Security Policy
- HSTS enabled

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Valid email is required",
      "value": "invalid-email"
    }
  ]
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created
- `204` - No Content
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `429` - Too Many Requests
- `500` - Internal Server Error

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| NODE_ENV | Environment (development/production) | development |
| PORT | Server port | 3000 |
| DATABASE_URL | MongoDB connection string | - |
| JWT_SECRET | JWT access token secret | - |
| JWT_REFRESH_SECRET | JWT refresh token secret | - |
| JWT_EXPIRES_IN | Access token expiration | 15m |
| JWT_REFRESH_EXPIRES_IN | Refresh token expiration | 7d |
| BCRYPT_ROUNDS | Password hashing rounds | 12 |
| MAX_LOGIN_ATTEMPTS | Max failed login attempts | 5 |
| LOCK_TIME | Account lock duration (minutes) | 15 |

## Project Structure

```
src/
├── config/
│   ├── database.js       # Database connection
│   ├── jwt.js           # JWT configuration
│   └── logger.js        # Winston logger
├── controllers/
│   ├── authController.js    # Authentication logic
│   └── userController.js    # User management logic
├── middleware/
│   ├── auth.js              # Authentication middleware
│   ├── errorHandler.js      # Error handling
│   ├── rateLimiter.js       # Rate limiting
│   ├── security.js          # Security headers
│   └── validation.js        # Input validation
├── models/
│   └── User.js              # User model
├── routes/
│   ├── authRoutes.js        # Auth endpoints
│   ├── userRoutes.js        # User endpoints
│   └── index.js             # Route aggregator
├── utils/
│   ├── migrate.js           # Database migration
│   ├── responseHandler.js   # Response formatting
│   └── tokenGenerator.js    # Token utilities
├── .env.example             # Environment template
├── package.json
├── README.md
└── server.js                # Application entry point
```

## Testing

The API can be tested using:
- Postman
- cURL
- Thunder Client (VS Code)
- Any HTTP client

### Example cURL Request

```bash
# Register
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#",
    "username": "testuser"
  }'

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#"
  }'

# Get profile (replace TOKEN)
curl -X GET http://localhost:3000/api/v1/users/profile \
  -H "Authorization: Bearer TOKEN"
```

## Deployment

### Production Checklist

1. Set `NODE_ENV=production`
2. Use strong, unique secrets for JWT_SECRET and JWT_REFRESH_SECRET
3. Configure proper CORS origins
4. Set up MongoDB replica set
5. Enable MongoDB authentication
6. Configure reverse proxy (Nginx/Apache)
7. Set up SSL/TLS certificates
8. Configure firewall rules
9. Set up monitoring and logging
10. Regular security updates

### PM2 Deployment

```bash
npm install -g pm2
pm2 start server.js --name "claude-flow-api"
pm2 save
pm2 startup
```

## Default Admin User

After running the migration script, a default admin user is created:

- Email: `admin@example.com`
- Password: `Admin123!@#`

**IMPORTANT:** Change this password immediately in production!

## License

MIT

## Support

For issues and questions, please open an issue on the repository.
