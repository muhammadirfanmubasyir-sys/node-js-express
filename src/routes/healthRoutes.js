const express = require('express');
const router = express.Router();
const os = require('os');
const mongoose = require('mongoose');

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
  const healthcheck = {
    uptime: process.uptime(),
    message: 'OK',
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
    res.status(200).json(healthcheck);
  } catch (error) {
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
 *       503:
 *         description: Service not ready
 */
router.get('/ready', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbReady = dbState === 1;

  const readiness = {
    status: dbReady ? 'ready' : 'not ready',
    timestamp: Date.now(),
    services: {
      database: dbReady ? 'ready' : 'unhealthy',
      cache: 'ready',
      api: 'ready'
    }
  };

  res.status(dbReady ? 200 : 503).json(readiness);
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
  res.status(200).json({
    status: 'alive',
    timestamp: Date.now()
  });
});

module.exports = router;
