import mongoose from 'mongoose';
import logger from '../config/logger.js';
import ResponseHandler from '../utils/responseHandler.js';

class HealthController {
  /**
   * Basic liveness probe - checks if the application is running
   * @route GET /health/live
   */
  static async liveness(req, res) {
    try {
      ResponseHandler.success(
        res,
        {
          status: 'ok',
          timestamp: new Date().toISOString(),
          uptime: process.uptime()
        },
        'Service is alive',
        200
      );
    } catch (error) {
      logger.error('Liveness check failed:', error);
      ResponseHandler.error(res, 'Liveness check failed', 503);
    }
  }

  /**
   * Readiness probe - checks if the application is ready to handle requests
   * @route GET /health/ready
   */
  static async readiness(req, res) {
    try {
      const checks = {
        database: await HealthController.checkDatabase(),
        memory: HealthController.checkMemory(),
        timestamp: new Date().toISOString()
      };

      const isReady = checks.database.status === 'ok' && checks.memory.status === 'ok';
      const statusCode = isReady ? 200 : 503;

      if (isReady) {
        ResponseHandler.success(
          res,
          {
            status: 'ready',
            checks
          },
          'Service is ready',
          statusCode
        );
      } else {
        ResponseHandler.error(
          res,
          'Service is not ready',
          statusCode,
          { checks }
        );
      }
    } catch (error) {
      logger.error('Readiness check failed:', error);
      ResponseHandler.error(res, 'Readiness check failed', 503);
    }
  }

  /**
   * Detailed health status - comprehensive system health information
   * @route GET /health/status
   */
  static async status(req, res) {
    try {
      const checks = {
        application: {
          status: 'ok',
          version: process.env.API_VERSION || 'v1',
          environment: process.env.NODE_ENV || 'development',
          uptime: process.uptime(),
          timestamp: new Date().toISOString()
        },
        database: await HealthController.checkDatabase(),
        memory: HealthController.checkMemory(),
        process: HealthController.checkProcess()
      };

      const overallStatus = Object.values(checks).every(
        check => check.status === 'ok'
      ) ? 'healthy' : 'degraded';

      const statusCode = overallStatus === 'healthy' ? 200 : 503;

      ResponseHandler.success(
        res,
        {
          status: overallStatus,
          checks
        },
        `Service is ${overallStatus}`,
        statusCode
      );
    } catch (error) {
      logger.error('Status check failed:', error);
      ResponseHandler.error(res, 'Status check failed', 503);
    }
  }

  /**
   * Simple health check (backwards compatibility)
   * @route GET /health
   */
  static async health(req, res) {
    try {
      const dbCheck = await HealthController.checkDatabase();

      ResponseHandler.success(
        res,
        {
          status: dbCheck.status === 'ok' ? 'ok' : 'degraded',
          timestamp: new Date().toISOString(),
          version: process.env.API_VERSION || 'v1',
          database: dbCheck.status
        },
        'API is running',
        dbCheck.status === 'ok' ? 200 : 503
      );
    } catch (error) {
      logger.error('Health check failed:', error);
      ResponseHandler.error(res, 'Health check failed', 503);
    }
  }

  /**
   * Check database connectivity
   */
  static async checkDatabase() {
    try {
      const state = mongoose.connection.readyState;
      const states = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting'
      };

      const isConnected = state === 1;

      // Perform a simple ping operation
      if (isConnected) {
        await mongoose.connection.db.admin().ping();
      }

      return {
        status: isConnected ? 'ok' : 'error',
        state: states[state],
        message: isConnected ? 'Database is connected' : 'Database is not connected',
        responseTime: isConnected ? 'operational' : 'n/a'
      };
    } catch (error) {
      logger.error('Database health check failed:', error);
      return {
        status: 'error',
        state: 'error',
        message: error.message,
        responseTime: 'n/a'
      };
    }
  }

  /**
   * Check memory usage
   */
  static checkMemory() {
    try {
      const memUsage = process.memoryUsage();
      const memoryThreshold = 0.9; // 90% threshold
      const totalMemory = memUsage.heapTotal;
      const usedMemory = memUsage.heapUsed;
      const memoryUsagePercentage = (usedMemory / totalMemory);

      const isHealthy = memoryUsagePercentage < memoryThreshold;

      return {
        status: isHealthy ? 'ok' : 'warning',
        usage: {
          heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
          heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
          rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`,
          external: `${Math.round(memUsage.external / 1024 / 1024)}MB`,
          percentage: `${Math.round(memoryUsagePercentage * 100)}%`
        },
        message: isHealthy ? 'Memory usage is normal' : 'Memory usage is high'
      };
    } catch (error) {
      logger.error('Memory health check failed:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }

  /**
   * Check process information
   */
  static checkProcess() {
    try {
      return {
        status: 'ok',
        info: {
          pid: process.pid,
          uptime: `${Math.round(process.uptime())}s`,
          nodeVersion: process.version,
          platform: process.platform,
          arch: process.arch
        }
      };
    } catch (error) {
      logger.error('Process health check failed:', error);
      return {
        status: 'error',
        message: error.message
      };
    }
  }
}

export default HealthController;
