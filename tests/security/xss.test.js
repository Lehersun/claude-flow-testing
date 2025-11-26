/**
 * Security Tests - XSS Attack Prevention
 * Tests for cross-site scripting prevention
 */

const request = require('supertest');
const app = require('../../src/app');
const User = require('../../src/models/User');
const { securityPayloads } = require('../fixtures/users');

describe('XSS Attack Prevention', () => {
  describe('Stored XSS Prevention', () => {
    it('should sanitize HTML in user name', async () => {
      for (const payload of securityPayloads.xss) {
        const response = await request(app)
          .post('/api/auth/register')
          .send({
            name: payload,
            email: `test${Date.now()}@example.com`,
            password: 'SecurePass123!',
          });

        if (response.status === 201) {
          const user = await User.findById(response.body.user.id);

          expect(user.name).not.toContain('<script>');
          expect(user.name).not.toContain('onerror=');
          expect(user.name).not.toContain('javascript:');
          expect(user.name).not.toContain('<svg');
        }
      }
    });

    it('should escape HTML entities in output', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: '<b>Bold Name</b>',
          email: 'test@example.com',
          password: 'SecurePass123!',
        });

      if (response.status === 201) {
        const output = JSON.stringify(response.body);
        expect(output).not.toContain('<b>');
        expect(output).not.toContain('</b>');
      }
    });

    it('should prevent event handler injection', async () => {
      const eventHandlers = [
        'onload=alert(1)',
        'onerror=alert(1)',
        'onclick=alert(1)',
        'onmouseover=alert(1)',
      ];

      for (const handler of eventHandlers) {
        const response = await request(app)
          .post('/api/auth/register')
          .send({
            name: `<img src=x ${handler}>`,
            email: `test${Date.now()}@example.com`,
            password: 'SecurePass123!',
          });

        if (response.status === 201) {
          const user = await User.findById(response.body.user.id);
          expect(user.name.toLowerCase()).not.toContain(handler.toLowerCase());
        }
      }
    });
  });

  describe('Reflected XSS Prevention', () => {
    it('should sanitize query parameters', async () => {
      const response = await request(app)
        .get('/api/search')
        .query({ q: '<script>alert("XSS")</script>' });

      const output = JSON.stringify(response.body);
      expect(output).not.toContain('<script>');
      expect(output).not.toContain('alert(');
    });

    it('should sanitize URL parameters', async () => {
      const response = await request(app)
        .get('/api/users/<script>alert(1)</script>');

      expect(response.status).not.toBe(200);
      const output = JSON.stringify(response.body);
      expect(output).not.toContain('<script>');
    });

    it('should escape error messages', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: '<script>alert(1)</script>',
          password: 'password',
        });

      const output = JSON.stringify(response.body);
      expect(output).not.toContain('<script>');
    });
  });

  describe('DOM-based XSS Prevention', () => {
    it('should set secure Content-Security-Policy header', async () => {
      const response = await request(app)
        .get('/api/health');

      expect(response.headers['content-security-policy']).toBeDefined();
      expect(response.headers['content-security-policy']).toContain("script-src 'self'");
    });

    it('should set X-Content-Type-Options header', async () => {
      const response = await request(app)
        .get('/api/health');

      expect(response.headers['x-content-type-options']).toBe('nosniff');
    });

    it('should set X-Frame-Options header', async () => {
      const response = await request(app)
        .get('/api/health');

      expect(response.headers['x-frame-options']).toBe('DENY');
    });

    it('should set X-XSS-Protection header', async () => {
      const response = await request(app)
        .get('/api/health');

      expect(response.headers['x-xss-protection']).toBe('1; mode=block');
    });
  });

  describe('JSON Response Safety', () => {
    it('should set correct Content-Type for JSON', async () => {
      const response = await request(app)
        .get('/api/users');

      expect(response.headers['content-type']).toContain('application/json');
    });

    it('should not allow JSONP', async () => {
      const response = await request(app)
        .get('/api/users')
        .query({ callback: 'maliciousFunction' });

      expect(response.headers['content-type']).toContain('application/json');
      expect(response.text).not.toContain('maliciousFunction(');
    });

    it('should escape Unicode characters in JSON', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: '\u003cscript\u003ealert(1)\u003c/script\u003e',
          email: 'test@example.com',
          password: 'SecurePass123!',
        });

      const output = JSON.stringify(response.body);
      expect(output).not.toContain('<script>');
    });
  });

  describe('HTML Injection Prevention', () => {
    it('should prevent HTML injection in error messages', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: '<h1>Heading</h1>',
          password: 'password',
        });

      const output = JSON.stringify(response.body);
      expect(output).not.toContain('<h1>');
      expect(output).not.toContain('</h1>');
    });

    it('should sanitize markdown in user input', async () => {
      const response = await request(app)
        .post('/api/profile')
        .send({
          bio: '[Click me](javascript:alert(1))',
        });

      if (response.status === 200) {
        const output = JSON.stringify(response.body);
        expect(output).not.toContain('javascript:');
      }
    });
  });

  describe('SVG XSS Prevention', () => {
    it('should prevent SVG-based XSS', async () => {
      const svgPayloads = [
        '<svg/onload=alert(1)>',
        '<svg><script>alert(1)</script></svg>',
        '<svg><foreignObject><body onload=alert(1)>',
      ];

      for (const payload of svgPayloads) {
        const response = await request(app)
          .post('/api/auth/register')
          .send({
            name: payload,
            email: `test${Date.now()}@example.com`,
            password: 'SecurePass123!',
          });

        if (response.status === 201) {
          const user = await User.findById(response.body.user.id);
          expect(user.name.toLowerCase()).not.toContain('onload=');
          expect(user.name).not.toContain('<svg');
        }
      }
    });
  });

  describe('CSS Injection Prevention', () => {
    it('should prevent CSS injection', async () => {
      const response = await request(app)
        .post('/api/profile')
        .send({
          style: 'color: red; } body { display: none; } .safe {',
        });

      expect([400, 403]).toContain(response.status);
    });

    it('should prevent CSS expression injection', async () => {
      const response = await request(app)
        .post('/api/profile')
        .send({
          customCss: 'width: expression(alert(1))',
        });

      expect([400, 403]).toContain(response.status);
    });
  });

  describe('Template Injection Prevention', () => {
    it('should prevent server-side template injection', async () => {
      const templatePayloads = [
        '{{7*7}}',
        '${7*7}',
        '<%= 7*7 %>',
        '#{7*7}',
      ];

      for (const payload of templatePayloads) {
        const response = await request(app)
          .post('/api/auth/register')
          .send({
            name: payload,
            email: `test${Date.now()}@example.com`,
            password: 'SecurePass123!',
          });

        if (response.status === 201) {
          const user = await User.findById(response.body.user.id);
          expect(user.name).not.toBe('49');
        }
      }
    });
  });
});
