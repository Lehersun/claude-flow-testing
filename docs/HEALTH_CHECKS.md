# Health Check Endpoints

This document describes the health check endpoints available in the Claude Flow API.

## Overview

The API provides four health check endpoints following Kubernetes and cloud-native best practices:

1. **Basic Health** - Simple status check
2. **Liveness** - Determines if the application is running
3. **Readiness** - Determines if the application is ready to serve traffic
4. **Status** - Detailed system health information

## Endpoints

### 1. Basic Health Check

**Endpoint:** `GET /api/health`

**Purpose:** Backwards-compatible basic health check

**Response (200 OK):**
```json
{
  "success": true,
  "message": "API is running",
  "data": {
    "status": "ok",
    "timestamp": "2025-01-26T10:30:00.000Z",
    "version": "v1",
    "database": "ok"
  }
}
```

**Response (503 Service Unavailable):**
```json
{
  "success": true,
  "message": "API is running",
  "data": {
    "status": "degraded",
    "timestamp": "2025-01-26T10:30:00.000Z",
    "version": "v1",
    "database": "error"
  }
}
```

**Use Case:** General purpose health check, backwards compatibility

---

### 2. Liveness Probe

**Endpoint:** `GET /api/health/live`

**Purpose:** Kubernetes liveness probe - checks if the application process is running

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Service is alive",
  "data": {
    "status": "ok",
    "timestamp": "2025-01-26T10:30:00.000Z",
    "uptime": 3600.5
  }
}
```

**Use Case:**
- Kubernetes liveness probes
- Container orchestration health checks
- Determining if the application needs to be restarted

**Kubernetes Configuration Example:**
```yaml
livenessProbe:
  httpGet:
    path: /api/health/live
    port: 3000
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 5
  failureThreshold: 3
```

---

### 3. Readiness Probe

**Endpoint:** `GET /api/health/ready`

**Purpose:** Kubernetes readiness probe - checks if the application is ready to receive traffic

**Response (200 OK - Ready):**
```json
{
  "success": true,
  "message": "Service is ready",
  "data": {
    "status": "ready",
    "checks": {
      "database": {
        "status": "ok",
        "state": "connected",
        "message": "Database is connected",
        "responseTime": "operational"
      },
      "memory": {
        "status": "ok",
        "usage": {
          "heapUsed": "45MB",
          "heapTotal": "120MB",
          "rss": "150MB",
          "external": "5MB",
          "percentage": "38%"
        },
        "message": "Memory usage is normal"
      },
      "timestamp": "2025-01-26T10:30:00.000Z"
    }
  }
}
```

**Response (503 Service Unavailable - Not Ready):**
```json
{
  "success": false,
  "message": "Service is not ready",
  "errors": {
    "checks": {
      "database": {
        "status": "error",
        "state": "disconnected",
        "message": "Database is not connected"
      },
      "memory": {
        "status": "ok",
        "usage": { ... }
      }
    }
  }
}
```

**Checks Performed:**
- Database connectivity (MongoDB)
- Memory usage (warns if > 90% heap used)

**Use Case:**
- Kubernetes readiness probes
- Load balancer health checks
- Determining if the service should receive traffic

**Kubernetes Configuration Example:**
```yaml
readinessProbe:
  httpGet:
    path: /api/health/ready
    port: 3000
  initialDelaySeconds: 10
  periodSeconds: 5
  timeoutSeconds: 3
  failureThreshold: 3
```

---

### 4. Detailed Status

**Endpoint:** `GET /api/health/status`

**Purpose:** Comprehensive system health information for monitoring and debugging

**Response (200 OK - Healthy):**
```json
{
  "success": true,
  "message": "Service is healthy",
  "data": {
    "status": "healthy",
    "checks": {
      "application": {
        "status": "ok",
        "version": "v1",
        "environment": "production",
        "uptime": 3600.5,
        "timestamp": "2025-01-26T10:30:00.000Z"
      },
      "database": {
        "status": "ok",
        "state": "connected",
        "message": "Database is connected",
        "responseTime": "operational"
      },
      "memory": {
        "status": "ok",
        "usage": {
          "heapUsed": "45MB",
          "heapTotal": "120MB",
          "rss": "150MB",
          "external": "5MB",
          "percentage": "38%"
        },
        "message": "Memory usage is normal"
      },
      "process": {
        "status": "ok",
        "info": {
          "pid": 12345,
          "uptime": "3600s",
          "nodeVersion": "v20.10.0",
          "platform": "linux",
          "arch": "x64"
        }
      }
    }
  }
}
```

**Response (503 Service Unavailable - Degraded):**
```json
{
  "success": true,
  "message": "Service is degraded",
  "data": {
    "status": "degraded",
    "checks": {
      // Same structure but with error statuses
    }
  }
}
```

**Checks Performed:**
- Application information (version, environment, uptime)
- Database connectivity and ping
- Memory usage with detailed metrics
- Process information (PID, Node version, platform)

**Use Case:**
- Monitoring dashboards
- Alerting systems
- Debugging and troubleshooting
- Capacity planning

---

## Health Check Strategy

### Status Codes

| Status Code | Meaning | Action |
|-------------|---------|--------|
| 200 OK | All checks passed | Service is healthy |
| 503 Service Unavailable | One or more checks failed | Service is degraded/not ready |

### Overall Status Values

| Status | Meaning |
|--------|---------|
| `ok` | Single check passed |
| `ready` | All readiness checks passed |
| `healthy` | All comprehensive checks passed |
| `degraded` | One or more checks failed |
| `error` | Critical failure |
| `warning` | Non-critical issue detected |

---

## Monitoring Integration

### Prometheus Metrics (Future Enhancement)

The health endpoints can be integrated with Prometheus for metrics collection:

```prometheus
# HELP api_health_status Health status of the API (1 = healthy, 0 = unhealthy)
# TYPE api_health_status gauge
api_health_status{check="database"} 1
api_health_status{check="memory"} 1

# HELP api_uptime_seconds Application uptime in seconds
# TYPE api_uptime_seconds gauge
api_uptime_seconds 3600.5
```

### Kubernetes Health Checks

**Complete Deployment Configuration:**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: claude-flow-api
spec:
  replicas: 3
  template:
    spec:
      containers:
      - name: api
        image: claude-flow-api:latest
        ports:
        - containerPort: 3000
        livenessProbe:
          httpGet:
            path: /api/health/live
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
          timeoutSeconds: 5
          failureThreshold: 3
        readinessProbe:
          httpGet:
            path: /api/health/ready
            port: 3000
          initialDelaySeconds: 10
          periodSeconds: 5
          timeoutSeconds: 3
          failureThreshold: 3
```

### Load Balancer Health Checks

**AWS Application Load Balancer:**
- Health check path: `/api/health/ready`
- Success codes: `200`
- Interval: 30 seconds
- Timeout: 5 seconds
- Healthy threshold: 2
- Unhealthy threshold: 3

**NGINX Load Balancer:**
```nginx
upstream api_backend {
    server api1.example.com:3000;
    server api2.example.com:3000;
    server api3.example.com:3000;
}

server {
    location / {
        proxy_pass http://api_backend;

        # Health check
        health_check uri=/api/health/ready
                     interval=10s
                     fails=3
                     passes=2;
    }
}
```

---

## Best Practices

### 1. Liveness vs Readiness

- **Liveness** should be lightweight and only check if the process is running
- **Readiness** should check if dependencies are available
- Never fail liveness for dependency issues (use readiness instead)

### 2. Timeout Configuration

- Liveness timeout: 5 seconds (should be very fast)
- Readiness timeout: 3-5 seconds (includes DB checks)
- Status timeout: 10 seconds (comprehensive checks)

### 3. Monitoring Strategy

```
Load Balancer → /health/ready (route traffic)
Kubernetes → /health/live (restart pod)
Monitoring → /health/status (alerts and metrics)
```

### 4. Alerting

Set up alerts based on:
- Consecutive readiness failures (3+)
- Memory usage > 80%
- Database connectivity issues
- Degraded status lasting > 5 minutes

---

## Testing

Run the health check tests:

```bash
npm test tests/health.test.js
```

Manual testing:

```bash
# Basic health
curl http://localhost:3000/api/health

# Liveness
curl http://localhost:3000/api/health/live

# Readiness
curl http://localhost:3000/api/health/ready

# Detailed status
curl http://localhost:3000/api/health/status
```

---

## Troubleshooting

### Common Issues

**1. Database Not Ready**
```
Status: 503
Message: "Database is not connected"
```
**Solution:** Check MongoDB connection string and ensure database is running

**2. High Memory Usage**
```
Status: warning
Message: "Memory usage is high"
```
**Solution:** Investigate memory leaks or increase container memory limits

**3. Liveness Failures**
```
Pod restarts frequently
```
**Solution:** Check application logs for crashes or unhandled exceptions

---

## Future Enhancements

Planned additions to health checks:

- [ ] Redis/cache connectivity check
- [ ] External API dependency checks
- [ ] Custom health check plugins
- [ ] Prometheus metrics endpoint
- [ ] Health check history/trends
- [ ] Configurable thresholds
- [ ] Circuit breaker integration
- [ ] Performance metrics (response times)
