/**
 * Unit Tests - Password Hashing and Validation
 * Tests for bcrypt password operations
 */

const bcrypt = require('bcryptjs');
const { hashPassword, comparePassword } = require('../../src/utils/password');

describe('Password Utilities', () => {
  const plainPassword = 'SecurePassword123!';
  let hashedPassword;

  describe('Password Hashing', () => {
    it('should hash password successfully', async () => {
      hashedPassword = await hashPassword(plainPassword);

      expect(hashedPassword).toBeDefined();
      expect(hashedPassword).not.toBe(plainPassword);
      expect(hashedPassword.length).toBeGreaterThan(50);
    });

    it('should produce different hashes for same password', async () => {
      const hash1 = await hashPassword(plainPassword);
      const hash2 = await hashPassword(plainPassword);

      expect(hash1).not.toBe(hash2);
    });

    it('should use appropriate salt rounds', async () => {
      const hash = await hashPassword(plainPassword);
      const rounds = bcrypt.getRounds(hash);

      expect(rounds).toBeGreaterThanOrEqual(10);
      expect(rounds).toBeLessThanOrEqual(12);
    });

    it('should handle special characters in password', async () => {
      const specialPassword = 'P@$$w0rd!#$%^&*()';
      const hash = await hashPassword(specialPassword);

      expect(hash).toBeDefined();
      expect(await comparePassword(specialPassword, hash)).toBe(true);
    });

    it('should handle unicode characters', async () => {
      const unicodePassword = 'Пароль123!';
      const hash = await hashPassword(unicodePassword);

      expect(hash).toBeDefined();
      expect(await comparePassword(unicodePassword, hash)).toBe(true);
    });

    it('should reject empty password', async () => {
      await expect(hashPassword('')).rejects.toThrow();
    });

    it('should reject null password', async () => {
      await expect(hashPassword(null)).rejects.toThrow();
    });
  });

  describe('Password Comparison', () => {
    beforeAll(async () => {
      hashedPassword = await hashPassword(plainPassword);
    });

    it('should validate correct password', async () => {
      const isValid = await comparePassword(plainPassword, hashedPassword);

      expect(isValid).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const isValid = await comparePassword('WrongPassword123!', hashedPassword);

      expect(isValid).toBe(false);
    });

    it('should be case-sensitive', async () => {
      const isValid = await comparePassword(plainPassword.toLowerCase(), hashedPassword);

      expect(isValid).toBe(false);
    });

    it('should reject password with extra characters', async () => {
      const isValid = await comparePassword(plainPassword + 'x', hashedPassword);

      expect(isValid).toBe(false);
    });

    it('should reject empty password comparison', async () => {
      const isValid = await comparePassword('', hashedPassword);

      expect(isValid).toBe(false);
    });

    it('should handle malformed hash gracefully', async () => {
      await expect(comparePassword(plainPassword, 'invalid-hash')).rejects.toThrow();
    });
  });

  describe('Performance', () => {
    it('should hash password within acceptable time', async () => {
      const start = Date.now();
      await hashPassword(plainPassword);
      const duration = Date.now() - start;

      // Should complete within 500ms
      expect(duration).toBeLessThan(500);
    });

    it('should compare password within acceptable time', async () => {
      const hash = await hashPassword(plainPassword);

      const start = Date.now();
      await comparePassword(plainPassword, hash);
      const duration = Date.now() - start;

      // Should complete within 200ms
      expect(duration).toBeLessThan(200);
    });
  });

  describe('Security', () => {
    it('should not expose original password in hash', async () => {
      const hash = await hashPassword(plainPassword);

      expect(hash).not.toContain(plainPassword);
      expect(hash).not.toContain(plainPassword.toLowerCase());
    });

    it('should resist timing attacks', async () => {
      const hash = await hashPassword(plainPassword);
      const timings = [];

      // Test multiple comparisons
      for (let i = 0; i < 10; i++) {
        const start = process.hrtime.bigint();
        await comparePassword('WrongPassword' + i, hash);
        const end = process.hrtime.bigint();
        timings.push(Number(end - start));
      }

      // Timings should be consistent (standard deviation < 20% of mean)
      const mean = timings.reduce((a, b) => a + b) / timings.length;
      const variance = timings.reduce((sum, t) => sum + Math.pow(t - mean, 2), 0) / timings.length;
      const stdDev = Math.sqrt(variance);

      expect(stdDev / mean).toBeLessThan(0.2);
    });
  });
});
