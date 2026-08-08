const Redis = require('ioredis');
const config = require('./env');
const { logger } = require('../utils/logger');

const createRedisClient = (options = {}) => {
  const redisConfig = {
    host: config.REDIS_HOST,
    port: config.REDIS_PORT,
    password: config.REDIS_PASSWORD || undefined,
    db: options.db || config.REDIS_DB,
    retryDelayOnFailover: 100,
    maxRetriesPerRequest: 3,
    ...options
  };

  const client = new Redis(redisConfig);

  client.on('connect', () => {
    logger.info('Redis client connected');
  });

  client.on('ready', () => {
    logger.info('Redis client ready');
  });

  client.on('error', (err) => {
    logger.error('Redis client error:', err);
  });

  client.on('close', () => {
    logger.warn('Redis client connection closed');
  });

  return client;
};

const redis = createRedisClient();

module.exports = redis;
module.exports.createRedisClient = createRedisClient;
