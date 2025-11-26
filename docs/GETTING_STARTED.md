# Getting Started Guide

Welcome to the REST API with Authentication! This guide will help you set up and make your first API call.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Environment Setup](#environment-setup)
4. [Database Setup](#database-setup)
5. [Running the Application](#running-the-application)
6. [Making Your First API Call](#making-your-first-api-call)
7. [Next Steps](#next-steps)

---

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **PostgreSQL** (v14 or higher) or **SQLite** for development
- **Git** (for cloning the repository)

### Verify Installation

```bash
# Check Node.js version
node --version  # Should be v18.x or higher

# Check npm version
npm --version

# Check PostgreSQL version (if using PostgreSQL)
psql --version
```

---

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/rest-api-project.git
cd rest-api-project
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Express.js (web framework)
- PostgreSQL/SQLite client
- JWT libraries
- Validation libraries
- Security middleware

---

## Environment Setup

### 1. Create Environment File

Copy the example environment file:

```bash
cp .env.example .env
```

### 2. Configure Environment Variables

Edit the `.env` file with your configuration:

```bash
# Server Configuration
NODE_ENV=development
PORT=3000
HOST=localhost

# Database Configuration (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=rest_api_db
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# OR for SQLite (Development)
DB_TYPE=sqlite
DB_PATH=./dev.sqlite

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=your-refresh-token-secret
JWT_REFRESH_EXPIRES_IN=7d

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100

# Security
BCRYPT_SALT_ROUNDS=10
CORS_ORIGIN=http://localhost:3000

# Logging
LOG_LEVEL=debug
```

### 3. Generate Secure Secrets

For production, generate secure random secrets:

```bash
# Generate JWT secret (Unix/Mac)
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Or use this command
openssl rand -base64 64
```

Replace `JWT_SECRET` and `JWT_REFRESH_SECRET` with the generated values.

---

## Database Setup

### Option 1: PostgreSQL (Recommended for Production)

#### 1. Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE rest_api_db;

# Create user (optional)
CREATE USER rest_api_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE rest_api_db TO rest_api_user;

# Exit
\q
```

#### 2. Run Migrations

```bash
npm run migrate
```

This creates the necessary tables:
- `users` - User accounts
- `tokens` - Refresh tokens
- `resources` - Example resources

### Option 2: SQLite (Development Only)

SQLite requires no setup. Just set in `.env`:

```bash
DB_TYPE=sqlite
DB_PATH=./dev.sqlite
```

Run migrations:

```bash
npm run migrate
```

---

## Running the Application

### Development Mode

Runs with hot-reload enabled:

```bash
npm run dev
```

You should see:

```
Server running on http://localhost:3000
Database connected successfully
Environment: development
```

### Production Mode

```bash
# Build (if using TypeScript)
npm run build

# Start production server
npm start
```

### Verify Server is Running

Open your browser or use curl:

```bash
curl http://localhost:3000/health

# Expected response:
# {"status":"ok","timestamp":"2025-11-26T02:42:00.000Z"}
```

---

## Making Your First API Call

### 1. Register a New User

Using **cURL**:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "SecurePassword123!"
  }'
```

Using **JavaScript**:

```javascript
const response = await fetch('http://localhost:3000/api/auth/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    username: 'testuser',
    email: 'test@example.com',
    password: 'SecurePassword123!'
  })
});

const data = await response.json();
console.log('Registration successful!', data);

// Save the token
const token = data.data.token;
```

**Expected Response**:

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "username": "testuser",
      "email": "test@example.com",
      "createdAt": "2025-11-26T02:42:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePassword123!"
  }'
```

Save the returned token for authenticated requests.

### 3. Access Protected Endpoint

```bash
# Replace {token} with your actual token
curl -X GET http://localhost:3000/api/users/me \
  -H "Authorization: Bearer {token}"
```

**Expected Response**:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "username": "testuser",
      "email": "test@example.com",
      "createdAt": "2025-11-26T02:42:00.000Z",
      "updatedAt": "2025-11-26T02:42:00.000Z"
    }
  }
}
```

---

## Testing the API

### Using Postman

1. Import the Postman collection: `docs/postman_collection.json`
2. Set the `baseUrl` variable to `http://localhost:3000`
3. Register a user using the "Register" request
4. The token will be automatically saved to the environment
5. Try other requests (they will use the saved token)

### Using the Swagger UI

Navigate to `http://localhost:3000/api-docs` in your browser for interactive API documentation.

### Running Automated Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test:watch
```

---

## Project Structure

```
project-root/
├── src/
│   ├── config/          # Configuration files
│   │   └── database.js
│   ├── controllers/     # Request handlers
│   │   ├── authController.js
│   │   └── userController.js
│   ├── middleware/      # Express middleware
│   │   ├── auth.js
│   │   ├── validate.js
│   │   └── errorHandler.js
│   ├── models/          # Database models
│   │   ├── User.js
│   │   └── Resource.js
│   ├── routes/          # API routes
│   │   ├── auth.js
│   │   └── users.js
│   ├── utils/           # Utility functions
│   │   ├── jwt.js
│   │   └── validation.js
│   └── server.js        # Main application file
├── tests/               # Test files
├── docs/                # Documentation
├── .env                 # Environment variables
├── .env.example         # Example environment file
├── package.json
└── README.md
```

---

## Common Issues & Troubleshooting

### Database Connection Error

**Error**: `ECONNREFUSED` or `database connection failed`

**Solution**:
1. Verify PostgreSQL is running: `pg_isready`
2. Check database credentials in `.env`
3. Ensure database exists: `psql -l`

### Port Already in Use

**Error**: `EADDRINUSE: address already in use :::3000`

**Solution**:
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use a different port in .env
PORT=3001
```

### Token Validation Error

**Error**: `Invalid token` or `Token expired`

**Solution**:
1. Check `JWT_SECRET` matches between registration and validation
2. Token might be expired - login again to get a new token
3. Ensure token is sent in correct format: `Bearer <token>`

### Migration Errors

**Error**: `Migration failed` or `table already exists`

**Solution**:
```bash
# Reset database (WARNING: deletes all data)
npm run migrate:reset

# Or manually drop tables and re-run
psql -d rest_api_db -c "DROP TABLE IF EXISTS users, tokens, resources CASCADE;"
npm run migrate
```

---

## Environment-Specific Configurations

### Development

```bash
NODE_ENV=development
LOG_LEVEL=debug
```

- Detailed error messages
- Debug logging enabled
- CORS allows all origins

### Production

```bash
NODE_ENV=production
LOG_LEVEL=error
```

- Minimal error details (security)
- Error-level logging only
- Strict CORS policy
- Rate limiting enforced

---

## Next Steps

Now that you have the API running, you can:

1. Read the [API Reference](./API.md) for detailed endpoint documentation
2. Learn about [Authentication](./AUTHENTICATION.md) and security best practices
3. Explore the [Developer Guide](./DEVELOPER_GUIDE.md) to understand the codebase
4. Try the example requests in the Postman collection
5. Build a frontend application to consume the API

---

## Quick Reference Commands

```bash
# Development
npm run dev              # Start development server
npm test                 # Run tests
npm run lint            # Lint code

# Database
npm run migrate         # Run migrations
npm run migrate:reset   # Reset database
npm run seed            # Seed test data

# Production
npm run build           # Build for production
npm start               # Start production server

# Utilities
npm run validate-env    # Validate environment variables
npm run generate-secret # Generate JWT secret
```

---

## Getting Help

- API Documentation: [API.md](./API.md)
- Authentication Guide: [AUTHENTICATION.md](./AUTHENTICATION.md)
- Developer Guide: [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)
- GitHub Issues: [Report a bug](https://github.com/yourusername/project/issues)
- Email Support: support@example.com

---

## Useful Resources

- [Express.js Documentation](https://expressjs.com/)
- [JWT Introduction](https://jwt.io/introduction)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [REST API Best Practices](https://restfulapi.net/)
- [HTTP Status Codes](https://httpstatuses.com/)

---

**Congratulations!** You've successfully set up the REST API. Happy coding!
