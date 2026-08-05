describe('Logger Utils', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  describe('logger', () => {
    it('should export logger and stream', () => {
      const { logger, stream } = require('../../src/utils/logger');
      expect(logger).toBeDefined();
      expect(stream).toBeDefined();
    });

    it('should have info, error, warn methods', () => {
      const { logger } = require('../../src/utils/logger');
      expect(typeof logger.info).toBe('function');
      expect(typeof logger.error).toBe('function');
      expect(typeof logger.warn).toBe('function');
    });

    it('stream.write should call logger.info', () => {
      const { logger, stream } = require('../../src/utils/logger');
      const spy = jest.spyOn(logger, 'info');
      stream.write('test message');
      expect(spy).toHaveBeenCalledWith('test message');
    });

    it('should add console transport in production with JSON format', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      const { logger } = require('../../src/utils/logger');
      const consoleTransports = logger.transports.filter(
        t => t instanceof require('winston').transports.Console
      );
      expect(consoleTransports.length).toBe(1);
      process.env.NODE_ENV = originalEnv;
    });
  });
});
