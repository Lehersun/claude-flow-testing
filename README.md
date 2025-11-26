# REST API with Authentication

A production-ready REST API built with Node.js, Express, and PostgreSQL, featuring JWT authentication, comprehensive security, and best practices.

---

## Features

- **JWT Authentication** - Secure token-based authentication
- **Password Security** - Bcrypt hashing with configurable salt rounds
- **Rate Limiting** - Protection against brute force attacks
- **Input Validation** - Comprehensive request validation
- **Error Handling** - Centralized error handling with custom error classes
- **Database Migrations** - Version-controlled database schema
- **API Documentation** - Complete OpenAPI/Swagger specification
- **Security Headers** - Helmet.js for secure HTTP headers
- **CORS Support** - Configurable cross-origin resource sharing
- **Logging** - Winston-based structured logging
- **Testing** - Comprehensive unit and integration tests
- **Docker Support** - Container-ready deployment

---

## Quick Start

### Prerequisites

- Node.js v18+
- PostgreSQL v14+ (or SQLite for development)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd rest-api-project

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
npm run migrate

# Start development server
npm run dev
```

The API will be running at `http://localhost:3000`

### First API Call

```bash
# Register a new user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "email": "john@example.com",
    "password": "SecurePassword123!"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePassword123!"
  }'

# Get user profile (replace {token} with your JWT)
curl -X GET http://localhost:3000/api/users/me \
  -H "Authorization: Bearer {token}"
```

---

## Documentation

Comprehensive documentation is available in the `/docs` directory:

- **[Getting Started](./docs/GETTING_STARTED.md)** - Installation, setup, and first API call
- **[API Reference](./docs/API.md)** - Complete endpoint documentation with examples
- **[Authentication Guide](./docs/AUTHENTICATION.md)** - Authentication flow and security best practices
- **[Developer Guide](./docs/DEVELOPER_GUIDE.md)** - Architecture, code organization, and development workflow
- **[OpenAPI Specification](./docs/openapi.yaml)** - Machine-readable API specification
- **[Postman Collection](./docs/postman_collection.json)** - Ready-to-use API testing collection

### Interactive API Documentation

Once the server is running, visit:
- **Swagger UI**: `http://localhost:3000/api-docs`

---

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| POST | `/api/auth/refresh` | Refresh access token | Yes (Refresh Token) |
| POST | `/api/auth/logout` | Logout user | Yes |

### Users

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/users/me` | Get current user profile | Yes |
| PUT | `/api/users/me` | Update current user profile | Yes |
| PUT | `/api/users/me/password` | Change password | Yes |
| DELETE | `/api/users/me` | Delete account | Yes |

### Resources

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/resources` | Get all resources (paginated) | Yes |
| GET | `/api/resources/:id` | Get single resource | Yes |
| POST | `/api/resources` | Create resource | Yes |
| PUT | `/api/resources/:id` | Update resource | Yes (Owner) |
| DELETE | `/api/resources/:id` | Delete resource | Yes (Owner) |

---

## Project Structure

```
project-root/
├── src/
│   ├── config/          # Configuration files
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Express middleware
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions
│   └── server.js        # Application entry point
├── tests/               # Test files
│   ├── unit/            # Unit tests
│   └── integration/     # Integration tests
├── docs/                # Documentation
├── .env                 # Environment variables
└── package.json
```

---

## Technology Stack

- **Runtime**: Node.js v18+
- **Framework**: Express.js v4
- **Database**: PostgreSQL v14+ / SQLite (dev)
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Validation**: express-validator
- **Testing**: Jest + Supertest
- **Logging**: Winston
- **Security**: Helmet.js, CORS, express-rate-limit
- **API Documentation**: OpenAPI 3.0 / Swagger

---

## Development

### Available Commands

```bash
# Development
npm run dev              # Start development server with auto-reload
npm test                 # Run tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Run tests with coverage report
npm run lint             # Lint code
npm run lint:fix         # Fix linting issues
npm run format           # Format code with Prettier

# Database
npm run migrate          # Run database migrations
npm run migrate:rollback # Rollback last migration
npm run migrate:status   # Check migration status
npm run seed             # Seed database with test data

# Production
npm run build            # Build for production (if using TypeScript)
npm start                # Start production server
```

### Environment Variables

Create a `.env` file in the root directory:

```bash
# Server
NODE_ENV=development
PORT=3000
HOST=localhost

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=rest_api_db
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=your-refresh-token-secret
JWT_REFRESH_EXPIRES_IN=7d

# Security
BCRYPT_SALT_ROUNDS=10
CORS_ORIGIN=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=debug
```

See `.env.example` for a complete reference.

---

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test tests/unit/utils/jwt.test.js
```

### Test Coverage

The project maintains high test coverage:

- **Unit Tests**: Individual functions and utilities
- **Integration Tests**: API endpoints and database operations
- **Coverage Target**: 80%+ for statements, branches, functions, and lines

View coverage report:

```bash
npm run test:coverage
open coverage/lcov-report/index.html
```

---

## Security Features

### Authentication & Authorization

- JWT-based stateless authentication
- Access tokens (24 hours) and refresh tokens (7 days)
- Secure password hashing with bcrypt
- Token validation middleware
- Role-based access control ready

### Security Best Practices

- **Rate Limiting**: Prevent brute force attacks
- **Input Validation**: Comprehensive request validation
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Helmet.js security headers
- **CORS**: Configurable cross-origin policies
- **HTTPS**: Production-ready SSL/TLS support
- **Secure Headers**: Content Security Policy, HSTS, etc.
- **Error Handling**: No sensitive data in error messages

### Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| `POST /api/auth/login` | 5 requests | 15 minutes |
| `POST /api/auth/register` | 3 requests | 1 hour |
| All other endpoints | 100 requests | 15 minutes |

---

## Deployment

### Docker

Build and run with Docker:

```bash
# Build image
docker build -t rest-api .

# Run container
docker run -p 3000:3000 --env-file .env rest-api
```

Or use Docker Compose:

```bash
docker-compose up
```

### Production Deployment

1. **Set environment to production**:
   ```bash
   NODE_ENV=production
   ```

2. **Use strong secrets**:
   ```bash
   # Generate secure JWT secret
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

3. **Enable HTTPS**: Use reverse proxy (nginx) or cloud provider SSL

4. **Configure database**: Use managed PostgreSQL service

5. **Set up monitoring**: Application monitoring and error tracking

6. **Configure logging**: Centralized logging service

7. **Enable backups**: Automated database backups

See [Developer Guide](./docs/DEVELOPER_GUIDE.md) for detailed deployment instructions.

---

## API Clients

### cURL Examples

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"user","email":"user@example.com","password":"Pass123!"}'

# Login
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Pass123!"}' \
  | jq -r '.data.token')

# Get profile
curl -X GET http://localhost:3000/api/users/me \
  -H "Authorization: Bearer $TOKEN"
```

### JavaScript (Fetch)

```javascript
// Register
const registerResponse = await fetch('http://localhost:3000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'johndoe',
    email: 'john@example.com',
    password: 'SecurePassword123!'
  })
});
const { data } = await registerResponse.json();
const token = data.token;

// Get profile
const profileResponse = await fetch('http://localhost:3000/api/users/me', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const profile = await profileResponse.json();
```

### Python (Requests)

```python
import requests

# Register
response = requests.post('http://localhost:3000/api/auth/register', json={
    'username': 'johndoe',
    'email': 'john@example.com',
    'password': 'SecurePassword123!'
})
token = response.json()['data']['token']

# Get profile
response = requests.get('http://localhost:3000/api/users/me',
    headers={'Authorization': f'Bearer {token}'})
profile = response.json()
```

---

## Troubleshooting

### Common Issues

**Database Connection Error**
```bash
# Check PostgreSQL is running
pg_isready

# Verify connection string in .env
DB_HOST=localhost
DB_PORT=5432
```

**Port Already in Use**
```bash
# Find and kill process using port 3000
lsof -i :3000
kill -9 <PID>

# Or use different port
PORT=3001
```

**Token Validation Error**
- Ensure `JWT_SECRET` matches across server instances
- Check token format: `Bearer <token>`
- Verify token hasn't expired

See [Getting Started Guide](./docs/GETTING_STARTED.md) for more troubleshooting tips.

---

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the code style guide (ESLint + Prettier)
- Write tests for new features
- Update documentation
- Ensure all tests pass (`npm test`)
- Maintain test coverage above 80%

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Support

- **Documentation**: [/docs](./docs)
- **Issues**: [GitHub Issues](https://github.com/yourusername/project/issues)
- **Email**: support@example.com
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/project/discussions)

---

## Roadmap

- [ ] Email verification
- [ ] Password reset flow
- [ ] Two-factor authentication (2FA)
- [ ] OAuth 2.0 integration (Google, GitHub)
- [ ] WebSocket support for real-time features
- [ ] GraphQL API endpoint
- [ ] Admin dashboard
- [ ] API versioning
- [ ] Internationalization (i18n)
- [ ] File upload support
- [ ] Advanced search and filtering
- [ ] Audit logging

---

## Acknowledgments

- [Express.js](https://expressjs.com/) - Web framework
- [PostgreSQL](https://www.postgresql.org/) - Database
- [JWT](https://jwt.io/) - Authentication standard
- [bcrypt](https://github.com/kelektiv/node.bcrypt.js) - Password hashing

---

## Project Status

**Current Version**: 1.0.0

**Status**: Production Ready

**Last Updated**: 2025-11-26

---

**Built with care for production use. Happy coding!**
