const express = require('express');
const router = express.Router();
const os = require('os');
const { logger } = require('../utils/logger');

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service healthy
 *       503:
 *         description: Service unhealthy
 */
router.get('/', (req, res) => {
  logger.info('Health: Health check requested');
  const healthcheck = {
    uptime: process.uptime(),
    message: 'OK',
    status: 'OK',
    timestamp: Date.now(),
    date: new Date().toISOString(),
    system: {
      platform: os.platform(),
      release: os.release(),
      totalMemory: `${Math.round(os.totalmem() / 1024 / 1024)} MB`,
      freeMemory: `${Math.round(os.freemem() / 1024 / 1024)} MB`,
      cpus: os.cpus().length,
      loadAverage: os.loadavg()
    },
    process: {
      pid: process.pid,
      nodeVersion: process.version,
      memoryUsage: {
        rss: `${Math.round(process.memoryUsage().rss / 1024 / 1024)} MB`,
        heapTotal: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)} MB`,
        heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)} MB`,
        external: `${Math.round(process.memoryUsage().external / 1024 / 1024)} MB`
      }
    }
  };

  try {
    logger.info('Health: Health check successful');
    res.status(200).json(healthcheck);
  } catch (error) {
    logger.error('Health: Health check failed', { error: error.message });
    healthcheck.message = error.message;
    res.status(503).json(healthcheck);
  }
});

/**
 * @swagger
 * /health/ready:
 *   get:
 *     summary: Readiness check
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service ready
 */
router.get('/ready', (req, res) => {
  logger.info('Health: Readiness check requested');
  // In production, check if all services are ready
  // (database, cache, external APIs, etc.)
  
  const readiness = {
    status: 'ready',
    timestamp: Date.now(),
    services: {
      database: 'ready', // Check actual database connection
      cache: 'ready',    // Check actual cache connection
      api: 'ready'       // Check actual API status
    }
  };

  logger.info('Health: Readiness check successful');
  res.status(200).json(readiness);
});

/**
 * @swagger
 * /health/live:
 *   get:
 *     summary: Liveness check
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service alive
 */
router.get('/live', (req, res) => {
  logger.info('Health: Liveness check requested');
  res.status(200).json({
    status: 'alive',
    timestamp: Date.now()
  });
});

module.exports = router;
