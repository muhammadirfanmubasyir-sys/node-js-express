const morgan = require('morgan');
const { logger } = require('../utils/logger');

// Custom morgan token for request body
morgan.token('body', (req) => {
  if (req.body && Object.keys(req.body).length > 0) {
    return JSON.stringify(req.body);
  }
  return '';
});

// Custom morgan token for user ID
morgan.token('userId', (req) => {
  return req.user?.id || 'anonymous';
});

// Custom morgan token for response time in color
morgan.token('response-time-color', (req, res) => {
  const responseTime = res.getHeader('X-Response-Time');
  if (responseTime) {
    const time = parseFloat(responseTime);
    if (time < 100) return `\x1b[32m${time}ms\x1b[0m`; // Green
    if (time < 500) return `\x1b[33m${time}ms\x1b[0m`; // Yellow
    return `\x1b[31m${time}ms\x1b[0m`; // Red
  }
  return '';
});

// Custom format for development
const devFormat = ':method :url :status :response-time-color - :userId';

// Custom format for production
const prodFormat = JSON.stringify({
  method: ':method',
  url: ':url',
  status: ':status',
  responseTime: ':response-time',
  userId: ':userId',
  contentLength: ':res[content-length]',
  userAgent: ':user-agent',
  ip: ':remote-addr'
});

// Request logging middleware
const requestLogger = (req, res, next) => {
  // Set start time
  const start = Date.now();
  
  // Set response time header BEFORE response is sent
  res.on('finish', () => {
    const duration = Date.now() - start;
    
    // Log request
    const logData = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      userId: req.user?.id || 'anonymous',
      ip: req.ip,
      userAgent: req.get('User-Agent')
    };

    if (res.statusCode >= 400) {
      logger.warn('Request failed', logData);
    } else {
      logger.info('Request completed', logData);
    }
  });

  next();
};

// Morgan middleware for HTTP request logging
const httpLogger = morgan(
  process.env.NODE_ENV === 'production' ? prodFormat : devFormat,
  {
    stream: {
      write: (message) => logger.info(message.trim())
    },
    skip: (req) => req.url === '/health' // Skip health check logs
  }
);

module.exports = {
  requestLogger,
  httpLogger
};
