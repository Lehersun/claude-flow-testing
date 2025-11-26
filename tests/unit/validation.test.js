/**
 * Unit Tests - Validation Middleware
 * Tests for request validation and sanitization
 */

const { validateRegistration, validateLogin, sanitizeInput } = require('../../src/middleware/validation');
const { invalidUsers } = require('../fixtures/users');

describe('Validation Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
  });

  describe('Registration Validation', () => {
    it('should accept valid registration data', () => {
      req.body = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'SecurePass123!',
      };

      validateRegistration(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should reject missing name', () => {
      req.body = {
        email: 'john@example.com',
        password: 'SecurePass123!',
      };

      validateRegistration(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Name is required',
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject invalid email format', () => {
      req.body = {
        name: 'John Doe',
        email: 'invalid-email',
        password: 'SecurePass123!',
      };

      validateRegistration(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Invalid email format',
      });
    });

    it('should reject weak password', () => {
      req.body = {
        name: 'John Doe',
        email: 'john@example.com',
        password: '123',
      };

      validateRegistration(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json.mock.calls[0][0].error).toContain('Password must be');
    });

    it('should enforce minimum password length', () => {
      req.body = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Ab1!',
      };

      validateRegistration(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should require password complexity', () => {
      const weakPasswords = ['password', 'PASSWORD', '12345678', 'abcdefgh'];

      weakPasswords.forEach(password => {
        req.body = {
          name: 'John Doe',
          email: 'john@example.com',
          password,
        };
        next.mockClear();
        res.status.mockClear();

        validateRegistration(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(next).not.toHaveBeenCalled();
      });
    });

    it('should trim whitespace from inputs', () => {
      req.body = {
        name: '  John Doe  ',
        email: '  john@example.com  ',
        password: 'SecurePass123!',
      };

      validateRegistration(req, res, next);

      expect(req.body.name).toBe('John Doe');
      expect(req.body.email).toBe('john@example.com');
      expect(next).toHaveBeenCalled();
    });

    it('should normalize email to lowercase', () => {
      req.body = {
        name: 'John Doe',
        email: 'John.Doe@Example.COM',
        password: 'SecurePass123!',
      };

      validateRegistration(req, res, next);

      expect(req.body.email).toBe('john.doe@example.com');
      expect(next).toHaveBeenCalled();
    });
  });

  describe('Login Validation', () => {
    it('should accept valid login credentials', () => {
      req.body = {
        email: 'john@example.com',
        password: 'SecurePass123!',
      };

      validateLogin(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should reject missing email', () => {
      req.body = {
        password: 'SecurePass123!',
      };

      validateLogin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject missing password', () => {
      req.body = {
        email: 'john@example.com',
      };

      validateLogin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(next).not.toHaveBeenCalled();
    });

    it('should validate email format', () => {
      req.body = {
        email: 'not-an-email',
        password: 'SecurePass123!',
      };

      validateLogin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('Input Sanitization', () => {
    it('should remove HTML tags', () => {
      const input = '<script>alert("XSS")</script>Hello';
      const sanitized = sanitizeInput(input);

      expect(sanitized).not.toContain('<script>');
      expect(sanitized).not.toContain('</script>');
    });

    it('should escape special characters', () => {
      const input = '"; DROP TABLE users; --';
      const sanitized = sanitizeInput(input);

      expect(sanitized).not.toContain('DROP TABLE');
      expect(sanitized.length).toBeGreaterThan(0);
    });

    it('should handle null input', () => {
      const sanitized = sanitizeInput(null);

      expect(sanitized).toBe('');
    });

    it('should handle undefined input', () => {
      const sanitized = sanitizeInput(undefined);

      expect(sanitized).toBe('');
    });

    it('should preserve safe text', () => {
      const input = 'Hello World!';
      const sanitized = sanitizeInput(input);

      expect(sanitized).toContain('Hello World');
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long inputs', () => {
      req.body = {
        name: 'a'.repeat(10000),
        email: 'test@example.com',
        password: 'SecurePass123!',
      };

      validateRegistration(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should handle Unicode characters', () => {
      req.body = {
        name: 'Иван Петров',
        email: 'ivan@example.com',
        password: 'SecurePass123!',
      };

      validateRegistration(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should handle empty strings', () => {
      req.body = {
        name: '',
        email: '',
        password: '',
      };

      validateRegistration(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });
});
