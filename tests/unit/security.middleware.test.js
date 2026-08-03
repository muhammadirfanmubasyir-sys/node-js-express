describe('Security Middleware', () => {
  let setupSecurityMiddleware;

  beforeEach(() => {
    jest.resetModules();
    jest.mock('helmet', () => jest.fn(() => (req, res, next) => next()));
    jest.mock('express-rate-limit', () => jest.fn(() => (req, res, next) => next()));
    jest.mock('express-mongo-sanitize', () => jest.fn(() => (req, res, next) => next()));
    jest.mock('xss-clean', () => jest.fn(() => (req, res, next) => next()));
    jest.mock('hpp', () => jest.fn(() => (req, res, next) => next()));
    jest.mock('cors', () => jest.fn(() => (req, res, next) => next()));

    const security = require('../../src/middleware/security');
    setupSecurityMiddleware = security.setupSecurityMiddleware;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('setupSecurityMiddleware', () => {
    it('should be a function', () => {
      expect(typeof setupSecurityMiddleware).toBe('function');
    });

    it('should call all security middleware', () => {
      const helmet = require('helmet');
      const rateLimit = require('express-rate-limit');
      const mongoSanitize = require('express-mongo-sanitize');
      const xss = require('xss-clean');
      const hpp = require('hpp');
      const cors = require('cors');

      const app = {
        use: jest.fn(),
        disable: jest.fn()
      };

      setupSecurityMiddleware(app);

      expect(helmet).toHaveBeenCalled();
      expect(cors).toHaveBeenCalled();
      expect(rateLimit).toHaveBeenCalled();
      expect(mongoSanitize).toHaveBeenCalled();
      expect(xss).toHaveBeenCalled();
      expect(hpp).toHaveBeenCalled();
    });

    it('should disable x-powered-by', () => {
      const app = {
        use: jest.fn(),
        disable: jest.fn()
      };

      setupSecurityMiddleware(app);

      expect(app.disable).toHaveBeenCalledWith('x-powered-by');
    });

    it('should apply rate limiter to /api routes', () => {
      const rateLimit = require('express-rate-limit');
      const app = {
        use: jest.fn(),
        disable: jest.fn()
      };

      setupSecurityMiddleware(app);

      expect(app.use).toHaveBeenCalledWith('/api', expect.any(Function));
    });
  });
});
