/**
 * Security Tests - SQL/NoSQL Injection Prevention
 * Tests for injection attack prevention
 */

const request = require('supertest');
const app = require('../../src/app');
const User = require('../../src/models/User');
const { securityPayloads } = require('../fixtures/users');

describe('Injection Attack Prevention', () => {
  describe('SQL Injection Attempts', () => {
    it('should prevent SQL injection in login email', async () => {
      for (const payload of securityPayloads.sqlInjection) {
        const response = await request(app)
          .post('/api/auth/login')
          .send({
            email: payload,
            password: 'password',
          });

        // Should not cause server error or expose data
        expect([400, 401]).toContain(response.status);
        expect(response.body).not.toHaveProperty('users');
        expect(response.body).not.toHaveProperty('password');
      }
    });

    it('should prevent SQL injection in registration', async () => {
      for (const payload of securityPayloads.sqlInjection) {
        const response = await request(app)
          .post('/api/auth/register')
          .send({
            name: 'Test User',
            email: payload,
            password: 'SecurePass123!',
          });

        expect([400, 409]).toContain(response.status);
      }
    });

    it('should not expose database structure in errors', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: "'; DROP TABLE users; --",
          password: 'password',
        });

      const errorMessage = JSON.stringify(response.body).toLowerCase();
      expect(errorMessage).not.toContain('table');
      expect(errorMessage).not.toContain('column');
      expect(errorMessage).not.toContain('database');
      expect(errorMessage).not.toContain('sql');
    });
  });

  describe('NoSQL Injection Attempts', () => {
    it('should prevent NoSQL injection in login', async () => {
      for (const payload of securityPayloads.nosqlInjection) {
        const response = await request(app)
          .post('/api/auth/login')
          .send({
            email: payload,
            password: payload,
          });

        expect(response.status).toBe(400);
        expect(response.body).not.toHaveProperty('token');
      }
    });

    it('should sanitize $where operators', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: { $where: 'this.password == "password"' },
          password: 'password',
        });

      expect(response.status).toBe(400);
    });

    it('should sanitize $regex operators', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: { $regex: '.*' },
          password: { $regex: '.*' },
        });

      expect(response.status).toBe(400);
    });

    it('should prevent query operator injection', async () => {
      const operators = ['$gt', '$gte', '$lt', '$lte', '$ne', '$in', '$nin'];

      for (const operator of operators) {
        const response = await request(app)
          .post('/api/auth/login')
          .send({
            email: { [operator]: '' },
            password: { [operator]: '' },
          });

        expect(response.status).toBe(400);
      }
    });
  });

  describe('Command Injection Prevention', () => {
    it('should prevent command injection in user input', async () => {
      const commandPayloads = [
        '; ls -la',
        '&& cat /etc/passwd',
        '| rm -rf /',
        '`whoami`',
        '$(whoami)',
      ];

      for (const payload of commandPayloads) {
        const response = await request(app)
          .post('/api/auth/register')
          .send({
            name: payload,
            email: 'test@example.com',
            password: 'SecurePass123!',
          });

        // Should sanitize or reject
        expect([400, 201]).toContain(response.status);

        if (response.status === 201) {
          const user = await User.findById(response.body.user.id);
          expect(user.name).not.toContain(';');
          expect(user.name).not.toContain('&&');
          expect(user.name).not.toContain('|');
        }
      }
    });
  });

  describe('LDAP Injection Prevention', () => {
    it('should prevent LDAP injection characters', async () => {
      const ldapPayloads = [
        '*)(uid=*',
        'admin)(&(password=*',
        '*))(|(cn=*',
      ];

      for (const payload of ldapPayloads) {
        const response = await request(app)
          .post('/api/auth/login')
          .send({
            email: payload,
            password: 'password',
          });

        expect([400, 401]).toContain(response.status);
      }
    });
  });

  describe('Path Traversal Prevention', () => {
    it('should prevent directory traversal in file operations', async () => {
      const pathPayloads = [
        '../../../etc/passwd',
        '..\\..\\..\\windows\\system32',
        '/etc/passwd',
        'C:\\Windows\\System32',
      ];

      for (const payload of pathPayloads) {
        const response = await request(app)
          .post('/api/upload')
          .field('filename', payload)
          .attach('file', Buffer.from('test'), 'test.txt');

        expect([400, 403]).toContain(response.status);
      }
    });
  });

  describe('Input Validation', () => {
    it('should validate input types strictly', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: ['array', 'instead', 'of', 'string'],
          email: { object: 'instead of string' },
          password: 123,
        });

      expect(response.status).toBe(400);
    });

    it('should enforce maximum input length', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'a'.repeat(10000),
          email: 'test@example.com',
          password: 'SecurePass123!',
        });

      expect(response.status).toBe(400);
    });

    it('should reject null bytes', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test\x00User',
          email: 'test@example.com',
          password: 'SecurePass123!',
        });

      expect([400, 201]).toContain(response.status);

      if (response.status === 201) {
        const user = await User.findById(response.body.user.id);
        expect(user.name).not.toContain('\x00');
      }
    });
  });

  describe('Database Query Safety', () => {
    it('should use parameterized queries', async () => {
      const response = await request(app)
        .get('/api/users')
        .query({ name: "'; DROP TABLE users; --" });

      expect([200, 400]).toContain(response.status);

      // Verify users table still exists
      const users = await User.find({});
      expect(users).toBeDefined();
    });

    it('should escape special characters in queries', async () => {
      const specialChars = ['\\', '$', '.', '*', '+', '?', '|', '{', '}', '[', ']', '(', ')', '^'];

      for (const char of specialChars) {
        const response = await request(app)
          .get('/api/users')
          .query({ name: char });

        expect(response.status).not.toBe(500);
      }
    });
  });
});
