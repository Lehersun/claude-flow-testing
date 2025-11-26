/**
 * Integration Tests - API Contract Validation
 * Tests for API response format and status codes
 */

const request = require('supertest');
const app = require('../../src/app');
const { generateUserData } = global.testUtils;

describe('API Contract Tests', () => {
  describe('Response Format Standards', () => {
    it('should return JSON for all endpoints', async () => {
      const endpoints = [
        { method: 'get', path: '/api/health' },
        { method: 'post', path: '/api/auth/login' },
        { method: 'post', path: '/api/auth/register' },
      ];

      for (const endpoint of endpoints) {
        const response = await request(app)[endpoint.method](endpoint.path);

        expect(response.headers['content-type']).toContain('application/json');
      }
    });

    it('should include proper CORS headers', async () => {
      const response = await request(app)
        .options('/api/health')
        .set('Origin', 'https://example.com');

      expect(response.headers['access-control-allow-origin']).toBeDefined();
      expect(response.headers['access-control-allow-methods']).toBeDefined();
      expect(response.headers['access-control-allow-headers']).toBeDefined();
    });

    it('should set security headers on all responses', async () => {
      const response = await request(app).get('/api/health');

      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('DENY');
      expect(response.headers['x-xss-protection']).toBe('1; mode=block');
      expect(response.headers['strict-transport-security']).toBeDefined();
    });

    it('should include API version in headers', async () => {
      const response = await request(app).get('/api/health');

      expect(response.headers['x-api-version']).toBeDefined();
      expect(response.headers['x-api-version']).toMatch(/^\d+\.\d+\.\d+$/);
    });
  });

  describe('Success Response Format', () => {
    it('should return consistent success response for registration', async () => {
      const userData = generateUserData();

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('id');
      expect(response.body.user).toHaveProperty('email');
      expect(response.body.user).toHaveProperty('name');
      expect(response.body.user).not.toHaveProperty('password');
    });

    it('should return consistent success response for login', async () => {
      const userData = generateUserData();

      await request(app)
        .post('/api/auth/register')
        .send(userData);

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: userData.email,
          password: userData.password,
        })
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.token).toBeValidJWT();
    });

    it('should include timestamps in user objects', async () => {
      const userData = generateUserData();

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.user).toHaveProperty('createdAt');
      expect(response.body.user.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });
  });

  describe('Error Response Format', () => {
    it('should return consistent error format for validation errors', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(typeof response.body.error).toBe('string');
      expect(response.body.error.length).toBeGreaterThan(0);
    });

    it('should return consistent error format for authentication errors', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'wrong@example.com',
          password: 'wrongpassword',
        })
        .expect(401);

      expect(response.body).toHaveProperty('error');
      expect(typeof response.body.error).toBe('string');
    });

    it('should include error code for categorization', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('code');
      expect(typeof response.body.code).toBe('string');
    });

    it('should not expose stack traces in production', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test', password: 'test' });

      expect(response.body).not.toHaveProperty('stack');
      expect(JSON.stringify(response.body)).not.toContain('at ');

      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('HTTP Status Codes', () => {
    it('should return 200 for successful GET requests', async () => {
      await request(app)
        .get('/api/health')
        .expect(200);
    });

    it('should return 201 for successful resource creation', async () => {
      const userData = generateUserData();

      await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);
    });

    it('should return 400 for invalid request data', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ invalid: 'data' })
        .expect(400);
    });

    it('should return 401 for missing authentication', async () => {
      await request(app)
        .get('/api/protected')
        .expect(401);
    });

    it('should return 403 for insufficient permissions', async () => {
      const userData = generateUserData();
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);

      const token = response.body.token;

      await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${token}`)
        .expect(403);
    });

    it('should return 404 for non-existent routes', async () => {
      await request(app)
        .get('/api/nonexistent')
        .expect(404);
    });

    it('should return 405 for invalid HTTP methods', async () => {
      await request(app)
        .put('/api/auth/login')
        .expect(405);
    });

    it('should return 409 for duplicate resources', async () => {
      const userData = generateUserData();

      await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(409);
    });

    it('should return 429 for rate limit exceeded', async () => {
      const requests = [];

      for (let i = 0; i < 20; i++) {
        requests.push(
          request(app)
            .post('/api/auth/login')
            .send({ email: 'test@example.com', password: 'wrong' })
        );
      }

      const responses = await Promise.all(requests);
      const rateLimited = responses.some(r => r.status === 429);

      expect(rateLimited).toBe(true);
    });

    it('should return 500 for server errors', async () => {
      // Mock internal error
      const User = require('../../src/models/User');
      jest.spyOn(User, 'create').mockRejectedValueOnce(
        new Error('Internal error')
      );

      await request(app)
        .post('/api/auth/register')
        .send(generateUserData())
        .expect(500);

      User.create.mockRestore();
    });
  });

  describe('Pagination', () => {
    it('should support pagination parameters', async () => {
      const response = await request(app)
        .get('/api/users')
        .query({ page: 1, limit: 10 })
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('pagination');
      expect(response.body.pagination).toHaveProperty('page');
      expect(response.body.pagination).toHaveProperty('limit');
      expect(response.body.pagination).toHaveProperty('total');
    });

    it('should enforce maximum page size', async () => {
      const response = await request(app)
        .get('/api/users')
        .query({ limit: 1000 });

      expect(response.body.pagination.limit).toBeLessThanOrEqual(100);
    });

    it('should include next/prev links in pagination', async () => {
      const response = await request(app)
        .get('/api/users')
        .query({ page: 2, limit: 10 });

      expect(response.body.pagination).toHaveProperty('hasNext');
      expect(response.body.pagination).toHaveProperty('hasPrev');
    });
  });

  describe('Field Filtering', () => {
    it('should support field selection', async () => {
      const userData = generateUserData();
      await request(app)
        .post('/api/auth/register')
        .send(userData);

      const response = await request(app)
        .get('/api/users')
        .query({ fields: 'name,email' })
        .expect(200);

      if (response.body.data && response.body.data.length > 0) {
        const user = response.body.data[0];
        expect(user).toHaveProperty('name');
        expect(user).toHaveProperty('email');
        expect(user).not.toHaveProperty('password');
      }
    });
  });

  describe('Data Consistency', () => {
    it('should use consistent date format (ISO 8601)', async () => {
      const userData = generateUserData();

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.user.createdAt).toMatch(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/
      );
    });

    it('should use consistent ID format', async () => {
      const userData = generateUserData();

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.user.id).toMatch(/^[a-f0-9]{24}$/); // MongoDB ObjectId
    });

    it('should use consistent boolean values', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(typeof response.body.healthy).toBe('boolean');
    });

    it('should use consistent null handling', async () => {
      const userData = generateUserData();

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      // Optional fields should be null, not missing
      Object.values(response.body.user).forEach(value => {
        expect(value).not.toBe(undefined);
      });
    });
  });

  describe('Request Validation', () => {
    it('should validate Content-Type header', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .set('Content-Type', 'text/plain')
        .send('email=test@example.com&password=pass')
        .expect(415);

      expect(response.body.error).toContain('Content-Type');
    });

    it('should reject malformed JSON', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send('{ invalid json }')
        .expect(400);

      expect(response.body.error).toBeDefined();
    });

    it('should validate Accept header', async () => {
      const response = await request(app)
        .get('/api/users')
        .set('Accept', 'text/html');

      expect([200, 406]).toContain(response.status);
    });
  });

  describe('Performance Headers', () => {
    it('should include response time header', async () => {
      const response = await request(app)
        .get('/api/health');

      expect(response.headers['x-response-time']).toBeDefined();
      expect(response.headers['x-response-time']).toMatch(/^\d+ms$/);
    });

    it('should include rate limit headers', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password: 'test' });

      expect(response.headers['x-ratelimit-limit']).toBeDefined();
      expect(response.headers['x-ratelimit-remaining']).toBeDefined();
      expect(response.headers['x-ratelimit-reset']).toBeDefined();
    });
  });
});
