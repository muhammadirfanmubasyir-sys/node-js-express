describe('Logger Middleware', () => {
  let requestLogger, httpLogger;

  beforeAll(() => {
    const loggerMiddleware = require('../../src/middleware/logger');
    requestLogger = loggerMiddleware.requestLogger;
    httpLogger = loggerMiddleware.httpLogger;
  });

  describe('requestLogger', () => {
    it('should call next()', () => {
      const req = { method: 'GET', originalUrl: '/test', ip: '127.0.0.1', get: jest.fn() };
      const res = { statusCode: 200, on: jest.fn() };
      const next = jest.fn();

      requestLogger(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should set up finish event listener', () => {
      const req = { method: 'GET', originalUrl: '/test', ip: '127.0.0.1', get: jest.fn() };
      const res = { statusCode: 200, on: jest.fn() };
      const next = jest.fn();

      requestLogger(req, res, next);

      expect(res.on).toHaveBeenCalledWith('finish', expect.any(Function));
    });
  });

  describe('httpLogger', () => {
    it('should be a function (morgan middleware)', () => {
      expect(typeof httpLogger).toBe('function');
    });
  });
});
