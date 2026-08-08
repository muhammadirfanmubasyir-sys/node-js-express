const express = require('express');
const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const swaggerConfig = require('./config/swagger');
const config = require('./config/env');
const { logger } = require('./utils/logger');
const { setupSecurityMiddleware } = require('./middleware/security');
const { requestLogger, httpLogger } = require('./middleware/logger');
const { errorHandler, notFound } = require('./middleware/error');
const redis = require('./config/redis');
const { seedDatabase } = require('./utils/seedData');

const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const contactRoutes = require('./routes/contactRoutes');
const healthRoutes = require('./routes/healthRoutes');

const app = express();

app.set('trust proxy', 1);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(express.static(path.join(__dirname, '../public')));

setupSecurityMiddleware(app);

app.use(httpLogger);
app.use(requestLogger);

app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/contact', contactRoutes);
app.use('/health', healthRoutes);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the Node.js Express API',
    version: '1.0.0',
    documentation: '/api/docs',
    health: '/health'
  });
});

const swaggerSpec = swaggerJsdoc(swaggerConfig);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Node.js Express API Documentation'
}));

app.get('/api/docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  try {
    await redis.ping();
    logger.info('Redis connection verified');

    await seedDatabase();

    const server = app.listen(config.PORT, () => {
      logger.info(`Server running in ${config.NODE_ENV} mode on port ${config.PORT}`);
      logger.info(`API Documentation: http://localhost:${config.PORT}/api/docs`);
      logger.info(`Health Check: http://localhost:${config.PORT}/health`);
    });

    process.on('SIGTERM', () => {
      logger.info('SIGTERM received. Shutting down gracefully...');
      server.close(() => {
        redis.disconnect();
        logger.info('Process terminated.');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      logger.info('SIGINT received. Shutting down gracefully...');
      server.close(() => {
        redis.disconnect();
        logger.info('Process terminated.');
        process.exit(0);
      });
    });

    process.on('unhandledRejection', (err) => {
      logger.error('Unhandled Rejection:', err);
      server.close(() => {
        redis.disconnect();
        process.exit(1);
      });
    });

    process.on('uncaughtException', (err) => {
      logger.error('Uncaught Exception:', err);
      server.close(() => {
        redis.disconnect();
        process.exit(1);
      });
    });

    return server;
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
