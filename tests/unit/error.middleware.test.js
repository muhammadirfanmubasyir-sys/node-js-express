const { ApiError, errorHandler, notFound, asyncHandler } = require('../../src/middleware/error');
const config = require('../../src/config/env');

describe('Error Middleware', () => {
  describe('ApiError', () => {
    it('should create an error with status code and message', () => {
      const error = new ApiError(404, 'Not found');
      expect(error.statusCode).toBe(404);
      expect(error.message).toBe('Not found');
      expect(error.isOperational).toBe(true);
      expect(error.details).toBeNull();
    });

    it('should create an error with details', () => {
      const details = [{ field: 'name', message: 'Required' }];
      const error = new ApiError(400, 'Validation error', details);
      expect(error.details).toEqual(details);
    });

    it('should be an instance of Error', () => {
      const error = new ApiError(500, 'Server error');
      expect(error).toBeInstanceOf(Error);
    });
  });

  describe('errorHandler', () => {
    let req, res, next;

    beforeEach(() => {
      req = {
        originalUrl: '/test',
        method: 'GET',
        ip: '127.0.0.1',
        user: { id: 1 }
      };
      res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };
      next = jest.fn();
    });

    it('should handle ApiError correctly', () => {
      const error = new ApiError(404, 'Not found');
      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          message: 'Not found'
        })
      }));
    });

    it('should handle CastError (Mongoose bad ObjectId)', () => {
      const error = new Error('bad id');
      error.name = 'CastError';
      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          message: 'Resource not found'
        })
      }));
    });

    it('should handle duplicate key error (code 11000)', () => {
      const error = new Error('duplicate');
      error.code = 11000;
      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          message: 'Duplicate field value entered'
        })
      }));
    });

    it('should handle ValidationError (Mongoose)', () => {
      const error = new Error('validation');
      error.name = 'ValidationError';
      error.errors = {
        name: { message: 'Name is required' },
        email: { message: 'Email is invalid' }
      };
      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false
      }));
    });

    it('should handle JsonWebTokenError', () => {
      const error = new Error('invalid token');
      error.name = 'JsonWebTokenError';
      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          message: 'Invalid token'
        })
      }));
    });

    it('should handle TokenExpiredError', () => {
      const error = new Error('token expired');
      error.name = 'TokenExpiredError';
      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          message: 'Token expired'
        })
      }));
    });

    it('should handle generic error with 500 status', () => {
      const error = new Error('something went wrong');
      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          message: 'something went wrong'
        })
      }));
    });

    it('should include details if error has details', () => {
      const error = new ApiError(400, 'Validation error', [{ field: 'name', message: 'Required' }]);
      errorHandler(error, req, res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        error: expect.objectContaining({
          details: expect.any(Array)
        })
      }));
    });

    it('should not include details if error has no details', () => {
      const error = new ApiError(404, 'Not found');
      errorHandler(error, req, res, next);

      const response = res.json.mock.calls[0][0];
      expect(response.error).not.toHaveProperty('details');
    });

    it('should include stack trace in development mode', () => {
      const originalNodeEnv = config.NODE_ENV;
      config.NODE_ENV = 'development';

      const error = new Error('test error');
      errorHandler(error, req, res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        error: expect.objectContaining({
          stack: expect.any(String)
        })
      }));

      config.NODE_ENV = originalNodeEnv;
    });

    it('should not include stack trace in production mode', () => {
      const originalNodeEnv = config.NODE_ENV;
      config.NODE_ENV = 'production';

      const error = new Error('test error');
      errorHandler(error, req, res, next);

      const response = res.json.mock.calls[0][0];
      expect(response.error).not.toHaveProperty('stack');

      config.NODE_ENV = originalNodeEnv;
    });

    it('should use default message when error has no message', () => {
      const error = new Error();
      error.message = '';
      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        error: expect.objectContaining({
          message: 'Internal Server Error'
        })
      }));
    });
  });

  describe('notFound', () => {
    it('should call next with 404 error', () => {
      const req = { originalUrl: '/nonexistent' };
      const res = {};
      const next = jest.fn();

      notFound(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 404,
        message: 'Route not found: /nonexistent'
      }));
    });
  });

  describe('asyncHandler', () => {
    it('should call the wrapped function', async () => {
      const fn = jest.fn().mockResolvedValue('done');
      const handler = asyncHandler(fn);

      const req = {};
      const res = {};
      const next = jest.fn();

      await handler(req, res, next);

      expect(fn).toHaveBeenCalledWith(req, res, next);
    });

    it('should catch and pass errors to next', async () => {
      const error = new Error('async error');
      const fn = jest.fn().mockRejectedValue(error);
      const handler = asyncHandler(fn);

      const req = {};
      const res = {};
      const next = jest.fn();

      await handler(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});
