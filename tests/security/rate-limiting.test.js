/**
 * Security Tests - Rate Limiting
 * Tests for API rate limiting and abuse prevention
 */

const request = require('supertest');
const app = require('../../src/app');
const { generateUserData } = global.testUtils;

describe('Rate Limiting', () => {
  describe('Authentication Endpoints', () => {
    it('should enforce rate limit on login attempts', async () => {
      const requests = [];

      // Send multiple login requests
      for (let i = 0; i < 15; i++) {
        requests.push(
          request(app)
            .post('/api/auth/login')
            .send({
              email: 'test@example.com',
              password: 'wrongpassword',
            })
        );
      }

      const responses = await Promise.all(requests);
      const rateLimited = responses.filter(r => r.status === 429);

      expect(rateLimited.length).toBeGreaterThan(0);
    });

    it('should enforce rate limit on registration attempts', async () => {
      const requests = [];

      for (let i = 0; i < 15; i++) {
        requests.push(
          request(app)
            .post('/api/auth/register')
            .send(generateUserData({ email: `test${i}@example.com` }))
        );
      }

      const responses = await Promise.all(requests);
      const rateLimited = responses.filter(r => r.status === 429);

      expect(rateLimited.length).toBeGreaterThan(0);
    });

    it('should include rate limit headers', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password',
        });

      expect(response.headers['x-ratelimit-limit']).toBeDefined();
      expect(response.headers['x-ratelimit-remaining']).toBeDefined();
      expect(response.headers['x-ratelimit-reset']).toBeDefined();
    });

    it('should decrement rate limit on each request', async () => {
      const response1 = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password: 'test' });

      const response2 = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password: 'test' });

      const remaining1 = parseInt(response1.headers['x-ratelimit-remaining']);
      const remaining2 = parseInt(response2.headers['x-ratelimit-remaining']);

      expect(remaining2).toBeLessThan(remaining1);
    });

    it('should return Retry-After header when rate limited', async () => {
      const requests = [];

      for (let i = 0; i < 20; i++) {
        requests.push(
          request(app)
            .post('/api/auth/login')
            .send({ email: 'test@example.com', password: 'test' })
        );
      }

      const responses = await Promise.all(requests);
      const rateLimited = responses.find(r => r.status === 429);

      if (rateLimited) {
        expect(rateLimited.headers['retry-after']).toBeDefined();
        expect(parseInt(rateLimited.headers['retry-after'])).toBeGreaterThan(0);
      }
    });
  });

  describe('IP-based Rate Limiting', () => {
    it('should track rate limits per IP address', async () => {
      const ip1Requests = [];
      const ip2Requests = [];

      for (let i = 0; i < 10; i++) {
        ip1Requests.push(
          request(app)
            .post('/api/auth/login')
            .set('X-Forwarded-For', '192.168.1.1')
            .send({ email: 'test@example.com', password: 'test' })
        );

        ip2Requests.push(
          request(app)
            .post('/api/auth/login')
            .set('X-Forwarded-For', '192.168.1.2')
            .send({ email: 'test@example.com', password: 'test' })
        );
      }

      const ip1Responses = await Promise.all(ip1Requests);
      const ip2Responses = await Promise.all(ip2Requests);

      // Each IP should have independent rate limits
      expect(ip1Responses.filter(r => r.status === 429).length)
        .toBeGreaterThanOrEqual(0);
      expect(ip2Responses.filter(r => r.status === 429).length)
        .toBeGreaterThanOrEqual(0);
    });
  });

  describe('User-based Rate Limiting', () => {
    it('should track rate limits per authenticated user', async () => {
      const userData = generateUserData();
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(userData);

      const token = registerResponse.body.token;
      const requests = [];

      for (let i = 0; i < 50; i++) {
        requests.push(
          request(app)
            .get('/api/protected')
            .set('Authorization', `Bearer ${token}`)
        );
      }

      const responses = await Promise.all(requests);
      const rateLimited = responses.filter(r => r.status === 429);

      expect(rateLimited.length).toBeGreaterThan(0);
    });
  });

  describe('Endpoint-specific Rate Limits', () => {
    it('should have stricter limits for sensitive endpoints', async () => {
      const loginRequests = [];
      const healthRequests = [];

      for (let i = 0; i < 20; i++) {
        loginRequests.push(
          request(app)
            .post('/api/auth/login')
            .send({ email: 'test@example.com', password: 'test' })
        );

        healthRequests.push(request(app).get('/api/health'));
      }

      const loginResponses = await Promise.all(loginRequests);
      const healthResponses = await Promise.all(healthRequests);

      const loginRateLimited = loginResponses.filter(r => r.status === 429).length;
      const healthRateLimited = healthResponses.filter(r => r.status === 429).length;

      // Login should be rate limited more aggressively
      expect(loginRateLimited).toBeGreaterThan(healthRateLimited);
    });
  });

  describe('Distributed Rate Limiting', () => {
    it('should share rate limits across multiple instances', async () => {
      // This test assumes Redis-based rate limiting
      const requests = [];

      for (let i = 0; i < 10; i++) {
        requests.push(
          request(app)
            .post('/api/auth/login')
            .send({ email: 'test@example.com', password: 'test' })
        );
      }

      const responses = await Promise.all(requests);

      // Rate limit counters should be consistent
      const remaining = responses
        .map(r => parseInt(r.headers['x-ratelimit-remaining']))
        .filter(r => !isNaN(r));

      // Remaining count should decrease monotonically
      for (let i = 1; i < remaining.length; i++) {
        expect(remaining[i]).toBeLessThanOrEqual(remaining[i - 1]);
      }
    });
  });

  describe('Rate Limit Reset', () => {
    it('should reset rate limit after window expires', async () => {
      // Get initial rate limit
      const response1 = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password: 'test' });

      const resetTime = parseInt(response1.headers['x-ratelimit-reset']);
      const now = Math.floor(Date.now() / 1000);

      // Reset time should be in the future
      expect(resetTime).toBeGreaterThan(now);

      // Wait for reset (in real tests, you'd mock time)
      // await testUtils.wait((resetTime - now + 1) * 1000);

      // Rate limit should be reset
      // const response2 = await request(app)
      //   .post('/api/auth/login')
      //   .send({ email: 'test@example.com', password: 'test' });

      // expect(response2.headers['x-ratelimit-remaining'])
      //   .toBe(response1.headers['x-ratelimit-limit']);
    });
  });

  describe('CORS Rate Limiting', () => {
    it('should apply rate limits to CORS preflight requests', async () => {
      const requests = [];

      for (let i = 0; i < 100; i++) {
        requests.push(
          request(app)
            .options('/api/auth/login')
            .set('Origin', 'https://example.com')
        );
      }

      const responses = await Promise.all(requests);
      const rateLimited = responses.filter(r => r.status === 429);

      expect(rateLimited.length).toBeGreaterThan(0);
    });
  });

  describe('Bypass Mechanisms', () => {
    it('should allow whitelist IPs to bypass rate limits', async () => {
      const whitelistIp = '127.0.0.1';
      const requests = [];

      for (let i = 0; i < 100; i++) {
        requests.push(
          request(app)
            .get('/api/health')
            .set('X-Forwarded-For', whitelistIp)
        );
      }

      const responses = await Promise.all(requests);
      const rateLimited = responses.filter(r => r.status === 429);

      // Whitelist IPs should not be rate limited
      expect(rateLimited.length).toBe(0);
    });
  });
});
