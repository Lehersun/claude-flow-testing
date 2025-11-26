/**
 * Integration Tests - User Registration Flow
 * Tests for complete user registration process
 */

const request = require('supertest');
const app = require('../../src/app');
const User = require('../../src/models/User');
const { generateUserData } = global.testUtils;

describe('User Registration Flow', () => {
  describe('POST /api/auth/register', () => {
    it('should register new user successfully', async () => {
      const userData = generateUserData();

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(userData.email);
      expect(response.body.user).not.toHaveProperty('password');
    });

    it('should create user in database', async () => {
      const userData = generateUserData();

      await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      const user = await User.findOne({ email: userData.email });
      expect(user).toBeDefined();
      expect(user.name).toBe(userData.name);
      expect(user.email).toBe(userData.email);
    });

    it('should hash password before storing', async () => {
      const userData = generateUserData();

      await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      const user = await User.findOne({ email: userData.email });
      expect(user.password).not.toBe(userData.password);
      expect(user.password).toMatch(/^\$2[aby]\$.{56}$/); // bcrypt format
    });

    it('should return valid JWT token', async () => {
      const userData = generateUserData();

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.token).toBeValidJWT();
    });

    it('should reject duplicate email', async () => {
      const userData = generateUserData();

      // First registration
      await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      // Duplicate registration
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(409);

      expect(response.body.error).toContain('already exists');
    });

    it('should reject invalid email format', async () => {
      const userData = generateUserData({ email: 'invalid-email' });

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.error).toContain('email');
    });

    it('should reject weak password', async () => {
      const userData = generateUserData({ password: '123' });

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.error).toContain('password');
    });

    it('should reject missing required fields', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({})
        .expect(400);

      expect(response.body.error).toBeDefined();
    });

    it('should trim whitespace from inputs', async () => {
      const userData = generateUserData({
        name: '  John Doe  ',
        email: '  john@example.com  ',
      });

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      const user = await User.findOne({ email: 'john@example.com' });
      expect(user.name).toBe('John Doe');
      expect(user.email).toBe('john@example.com');
    });

    it('should normalize email to lowercase', async () => {
      const userData = generateUserData({
        email: 'John.Doe@Example.COM',
      });

      await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      const user = await User.findOne({ email: 'john.doe@example.com' });
      expect(user).toBeDefined();
    });

    it('should set default role to "user"', async () => {
      const userData = generateUserData();

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.user.role).toBe('user');
    });

    it('should not allow role escalation', async () => {
      const userData = generateUserData({ role: 'admin' });

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.user.role).toBe('user');
    });

    it('should set timestamps', async () => {
      const userData = generateUserData();

      await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      const user = await User.findOne({ email: userData.email });
      expect(user.createdAt).toBeDefined();
      expect(user.updatedAt).toBeDefined();
    });
  });

  describe('Registration Rate Limiting', () => {
    it('should enforce rate limits', async () => {
      const requests = [];

      // Send multiple registration requests
      for (let i = 0; i < 10; i++) {
        const userData = generateUserData({ email: `test${i}@example.com` });
        requests.push(
          request(app)
            .post('/api/auth/register')
            .send(userData)
        );
      }

      const responses = await Promise.all(requests);
      const tooManyRequests = responses.filter(r => r.status === 429);

      expect(tooManyRequests.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should handle database errors gracefully', async () => {
      // Mock database error
      jest.spyOn(User.prototype, 'save').mockRejectedValueOnce(
        new Error('Database connection failed')
      );

      const userData = generateUserData();

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(500);

      expect(response.body.error).toBeDefined();
      User.prototype.save.mockRestore();
    });

    it('should return consistent error format', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(typeof response.body.error).toBe('string');
    });
  });
});
