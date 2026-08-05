const app = require('./app');
const config = require('./config/env');
const { logger } = require('./utils/logger');
const { connectDB, disconnectDB } = require('./config/db');
const { seed } = require('./utils/seed');

const start = async () => {
  await connectDB();
  await seed();

  const server = app.listen(config.PORT, () => {
    logger.info(`Server running in ${config.NODE_ENV} mode on port ${config.PORT}`);
    logger.info(`API Documentation: http://localhost:${config.PORT}/api/docs`);
    logger.info(`Health Check: http://localhost:${config.PORT}/health`);
  });

  process.on('SIGTERM', async () => {
    logger.info('SIGTERM received. Shutting down gracefully...');
    await disconnectDB();
    server.close(() => {
      logger.info('Process terminated.');
      process.exit(0);
    });
  });

  process.on('SIGINT', async () => {
    logger.info('SIGINT received. Shutting down gracefully...');
    await disconnectDB();
    server.close(() => {
      logger.info('Process terminated.');
      process.exit(0);
    });
  });

  process.on('unhandledRejection', async (err) => {
    logger.error('Unhandled Rejection:', err);
    await disconnectDB();
    server.close(() => {
      process.exit(1);
    });
  });

  process.on('uncaughtException', async (err) => {
    logger.error('Uncaught Exception:', err);
    await disconnectDB();
    server.close(() => {
      process.exit(1);
    });
  });
};

start();

module.exports = app;
