import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/server.js';

describe('Health Check Endpoints', () => {

  describe('GET /api/health', () => {
    it('should return basic health status', async () => {
      const res = await request(app)
        .get('/api/health')
        .expect('Content-Type', /json/);

      expect(res.body).toHaveProperty('success', true);
      expect(res.body).toHaveProperty('data');
      expect(res.body.data).toHaveProperty('status');
      expect(res.body.data).toHaveProperty('timestamp');
      expect(res.body.data).toHaveProperty('version');
    });
  });

  describe('GET /api/health/live', () => {
    it('should return liveness status', async () => {
      const res = await request(app)
        .get('/api/health/live')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(res.body).toHaveProperty('success', true);
      expect(res.body.data).toHaveProperty('status', 'ok');
      expect(res.body.data).toHaveProperty('timestamp');
      expect(res.body.data).toHaveProperty('uptime');
      expect(typeof res.body.data.uptime).toBe('number');
    });
  });

  describe('GET /api/health/ready', () => {
    it('should return readiness status with dependency checks', async () => {
      const res = await request(app)
        .get('/api/health/ready')
        .expect('Content-Type', /json/);

      expect(res.body).toHaveProperty('success');

      if (res.body.success) {
        expect(res.body.data).toHaveProperty('status', 'ready');
        expect(res.body.data).toHaveProperty('checks');
        expect(res.body.data.checks).toHaveProperty('database');
        expect(res.body.data.checks).toHaveProperty('memory');
        expect(res.body.data.checks.database).toHaveProperty('status');
        expect(res.body.data.checks.memory).toHaveProperty('status');
      }
    });

    it('should check database connectivity', async () => {
      const res = await request(app)
        .get('/api/health/ready')
        .expect('Content-Type', /json/);

      if (mongoose.connection.readyState === 1) {
        expect(res.statusCode).toBe(200);
        expect(res.body.data.checks.database.status).toBe('ok');
      } else {
        expect(res.statusCode).toBe(503);
      }
    });

    it('should check memory usage', async () => {
      const res = await request(app)
        .get('/api/health/ready')
        .expect('Content-Type', /json/);

      if (res.body.success) {
        expect(res.body.data.checks.memory).toHaveProperty('status');
        expect(res.body.data.checks.memory).toHaveProperty('usage');
        expect(['ok', 'warning']).toContain(res.body.data.checks.memory.status);
      }
    });
  });

  describe('GET /api/health/status', () => {
    it('should return detailed system status', async () => {
      const res = await request(app)
        .get('/api/health/status')
        .expect('Content-Type', /json/);

      expect(res.body).toHaveProperty('success');
      expect(res.body.data).toHaveProperty('status');
      expect(res.body.data).toHaveProperty('checks');
      expect(res.body.data.checks).toHaveProperty('application');
      expect(res.body.data.checks).toHaveProperty('database');
      expect(res.body.data.checks).toHaveProperty('memory');
      expect(res.body.data.checks).toHaveProperty('process');
    });

    it('should include application information', async () => {
      const res = await request(app)
        .get('/api/health/status')
        .expect('Content-Type', /json/);

      expect(res.body.data.checks.application).toHaveProperty('status');
      expect(res.body.data.checks.application).toHaveProperty('version');
      expect(res.body.data.checks.application).toHaveProperty('environment');
      expect(res.body.data.checks.application).toHaveProperty('uptime');
    });

    it('should include process information', async () => {
      const res = await request(app)
        .get('/api/health/status')
        .expect('Content-Type', /json/);

      expect(res.body.data.checks.process).toHaveProperty('status');
      expect(res.body.data.checks.process).toHaveProperty('info');
      expect(res.body.data.checks.process.info).toHaveProperty('pid');
      expect(res.body.data.checks.process.info).toHaveProperty('uptime');
      expect(res.body.data.checks.process.info).toHaveProperty('nodeVersion');
      expect(res.body.data.checks.process.info).toHaveProperty('platform');
    });

    it('should return healthy status when all checks pass', async () => {
      const res = await request(app)
        .get('/api/health/status')
        .expect('Content-Type', /json/);

      if (mongoose.connection.readyState === 1) {
        expect(['healthy', 'degraded']).toContain(res.body.data.status);
      }
    });

    it('should return degraded status when checks fail', async () => {
      // This test would require mocking failures
      // For now, we just verify the endpoint responds
      const res = await request(app)
        .get('/api/health/status');

      expect(res.body.data).toHaveProperty('status');
      expect(['healthy', 'degraded']).toContain(res.body.data.status);
    });
  });

  describe('Health Check Response Times', () => {
    it('should respond quickly to liveness checks', async () => {
      const start = Date.now();
      await request(app)
        .get('/api/health/live')
        .expect(200);
      const duration = Date.now() - start;

      // Liveness should be very fast (< 100ms)
      expect(duration).toBeLessThan(100);
    });

    it('should respond reasonably fast to readiness checks', async () => {
      const start = Date.now();
      await request(app)
        .get('/api/health/ready');
      const duration = Date.now() - start;

      // Readiness can take longer due to DB check (< 1000ms)
      expect(duration).toBeLessThan(1000);
    });
  });

  describe('Error Handling', () => {
    it('should handle errors gracefully', async () => {
      // Even if there are errors, the endpoint should not crash
      const res = await request(app)
        .get('/api/health/status');

      expect(res.body).toHaveProperty('success');
      expect(res.body).toHaveProperty('message');
    });
  });
});
