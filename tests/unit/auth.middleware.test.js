const jwt = require('jsonwebtoken');
const config = require('../../src/config/env');

describe('Auth Middleware', () => {
  let generateToken, verifyToken, authenticate, authorize, optionalAuth, users;

  beforeEach(() => {
    jest.resetModules();
    const auth = require('../../src/middleware/auth');
    generateToken = auth.generateToken;
    verifyToken = auth.verifyToken;
    authenticate = auth.authenticate;
    authorize = auth.authorize;
    optionalAuth = auth.optionalAuth;
    users = auth.users;
  });

  describe('generateToken', () => {
    it('should generate a valid JWT token', () => {
      const token = generateToken(1, 'admin');
      expect(typeof token).toBe('string');
      const decoded = jwt.verify(token, config.JWT_SECRET);
      expect(decoded.id).toBe(1);
      expect(decoded.role).toBe('admin');
    });

    it('should generate token with user role', () => {
      const token = generateToken(2, 'user');
      const decoded = jwt.verify(token, config.JWT_SECRET);
      expect(decoded.role).toBe('user');
    });
  });

  describe('verifyToken', () => {
    it('should verify a valid token', () => {
      const token = generateToken(1, 'admin');
      const decoded = verifyToken(token);
      expect(decoded.id).toBe(1);
    });

    it('should throw on invalid token', () => {
      expect(() => verifyToken('invalid')).toThrow();
    });
  });

  describe('authenticate', () => {
    it('should call next with user on valid token', () => {
      const token = generateToken(1, 'admin');
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = {};
      const next = jest.fn();

      authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith();
      expect(req.user).toBeDefined();
      expect(req.user.id).toBe(1);
      expect(req.user.role).toBe('admin');
    });

    it('should return 401 if no authorization header', () => {
      const req = { headers: {} };
      const res = {};
      const next = jest.fn();

      authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401,
        message: 'Access denied. No token provided.'
      }));
    });

    it('should return 401 if authorization header does not start with Bearer', () => {
      const req = { headers: { authorization: 'Basic abc' } };
      const res = {};
      const next = jest.fn();

      authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401
      }));
    });

    it('should return 401 for invalid token', () => {
      const req = { headers: { authorization: 'Bearer invalid-token' } };
      const res = {};
      const next = jest.fn();

      authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401
      }));
    });

    it('should return 401 for expired token', async () => {
      const token = jwt.sign({ id: 1, role: 'admin' }, config.JWT_SECRET, { expiresIn: '0s' });
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = {};
      const next = jest.fn();

      await new Promise(resolve => setTimeout(resolve, 1100));

      authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401
      }));
    });

    it('should return 401 if user not found', () => {
      const token = jwt.sign({ id: 9999, role: 'user' }, config.JWT_SECRET, { expiresIn: '1h' });
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = {};
      const next = jest.fn();

      authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401,
        message: 'Invalid token. User not found.'
      }));
    });

    it('should pass unexpected errors to next', () => {
      const req = { headers: { authorization: 'Bearer ' } };
      const res = {};
      const next = jest.fn();

      authenticate(req, res, next);

      expect(next).toHaveBeenCalled();
      const error = next.mock.calls[0][0];
      expect(error).toBeDefined();
    });
  });

  describe('authorize', () => {
    it('should call next if user has required role', () => {
      const req = { user: { id: 1, role: 'admin' } };
      const res = {};
      const next = jest.fn();

      const middleware = authorize('admin');
      middleware(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });

    it('should return 403 if user does not have required role', () => {
      const req = { user: { id: 2, role: 'user' } };
      const res = {};
      const next = jest.fn();

      const middleware = authorize('admin');
      middleware(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 403,
        message: 'Insufficient permissions'
      }));
    });

    it('should return 401 if no user on request', () => {
      const req = {};
      const res = {};
      const next = jest.fn();

      const middleware = authorize('admin');
      middleware(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401,
        message: 'Authentication required'
      }));
    });

    it('should allow multiple roles', () => {
      const req = { user: { id: 1, role: 'user' } };
      const res = {};
      const next = jest.fn();

      const middleware = authorize('admin', 'user');
      middleware(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });
  });

  describe('optionalAuth', () => {
    it('should call next without user if no token', () => {
      const req = { headers: {} };
      const res = {};
      const next = jest.fn();

      optionalAuth(req, res, next);

      expect(next).toHaveBeenCalledWith();
      expect(req.user).toBeUndefined();
    });

    it('should attach user if valid token', () => {
      const token = generateToken(1, 'admin');
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = {};
      const next = jest.fn();

      optionalAuth(req, res, next);

      expect(next).toHaveBeenCalledWith();
      expect(req.user).toBeDefined();
    });

    it('should call next without user for invalid token', () => {
      const req = { headers: { authorization: 'Bearer invalid' } };
      const res = {};
      const next = jest.fn();

      optionalAuth(req, res, next);

      expect(next).toHaveBeenCalledWith();
      expect(req.user).toBeUndefined();
    });

    it('should not attach user if user not found in db', () => {
      const token = jwt.sign({ id: 9999, role: 'user' }, config.JWT_SECRET, { expiresIn: '1h' });
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = {};
      const next = jest.fn();

      optionalAuth(req, res, next);

      expect(next).toHaveBeenCalledWith();
      expect(req.user).toBeUndefined();
    });
  });
});
