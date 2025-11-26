import express from 'express';
import HealthController from '../controllers/healthController.js';

const router = express.Router();

/**
 * Health Check Routes
 *
 * These endpoints follow Kubernetes health check best practices:
 * - /health - Basic health check (backwards compatibility)
 * - /health/live - Liveness probe (is the app running?)
 * - /health/ready - Readiness probe (is the app ready to serve traffic?)
 * - /health/status - Detailed status information
 */

// Basic health check (backwards compatibility)
router.get('/', HealthController.health);

// Kubernetes-style liveness probe
// Returns 200 if the application is running
// Use this for container orchestration liveness checks
router.get('/live', HealthController.liveness);

// Kubernetes-style readiness probe
// Returns 200 if the application is ready to receive traffic
// Returns 503 if dependencies (database, etc.) are not available
// Use this for load balancer health checks
router.get('/ready', HealthController.readiness);

// Detailed status endpoint
// Returns comprehensive system health information
// Useful for monitoring and debugging
router.get('/status', HealthController.status);

export default router;
