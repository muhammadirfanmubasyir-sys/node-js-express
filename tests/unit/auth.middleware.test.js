const jwt = require('jsonwebtoken');
const config = require('../../src/config/env');
const { connect, disconnect, clearDatabase } = require('../setup');
const User = require('../../src/models/User');
const auth = require('../../src/middleware/auth');

const { generateToken, verifyToken, authenticate, authorize, optionalAuth } = auth;

describe('Auth Middleware', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await disconnect();
  });

  beforeEach(async () => {
    await clearDatabase();
  });

  describe('generateToken', () => {
    it('should generate a valid JWT token', async () => {
      const user = await User.create({ name: 'Admin', email: 'admin@test.com', password: 'password123', role: 'admin' });
      const token = generateToken(user._id, 'admin');
      expect(typeof token).toBe('string');
      const decoded = jwt.verify(token, config.JWT_SECRET);
      expect(decoded.id).toBe(user._id.toString());
      expect(decoded.role).toBe('admin');
    });

    it('should generate token with user role', async () => {
      const user = await User.create({ name: 'User', email: 'user@test.com', password: 'password123', role: 'user' });
      const token = generateToken(user._id, 'user');
      const decoded = jwt.verify(token, config.JWT_SECRET);
      expect(decoded.role).toBe('user');
    });
  });

  describe('verifyToken', () => {
    it('should verify a valid token', async () => {
      const user = await User.create({ name: 'Admin', email: 'admin@test.com', password: 'password123', role: 'admin' });
      const token = generateToken(user._id, 'admin');
      const decoded = verifyToken(token);
      expect(decoded.id).toBe(user._id.toString());
    });

    it('should throw on invalid token', () => {
      expect(() => verifyToken('invalid')).toThrow();
    });
  });

  describe('authenticate', () => {
    it('should call next with user on valid token', async () => {
      const user = await User.create({ name: 'Admin', email: 'admin@test.com', password: 'password123', role: 'admin' });
      const token = generateToken(user._id, 'admin');
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = {};
      const next = jest.fn();

      await authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith();
      expect(req.user).toBeDefined();
      expect(req.user.id.toString()).toBe(user._id.toString());
      expect(req.user.role).toBe('admin');
    });

    it('should return 401 if no authorization header', async () => {
      const req = { headers: {} };
      const res = {};
      const next = jest.fn();

      await authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401,
        message: 'Access denied. No token provided.'
      }));
    });

    it('should return 401 if authorization header does not start with Bearer', async () => {
      const req = { headers: { authorization: 'Basic abc' } };
      const res = {};
      const next = jest.fn();

      await authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401
      }));
    });

    it('should return 401 for invalid token', async () => {
      const req = { headers: { authorization: 'Bearer invalid-token' } };
      const res = {};
      const next = jest.fn();

      await authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401
      }));
    });

    it('should return 401 for expired token', async () => {
      const user = await User.create({ name: 'Admin', email: 'admin@test.com', password: 'password123', role: 'admin' });
      const token = jwt.sign({ id: user._id, role: 'admin' }, config.JWT_SECRET, { expiresIn: '0s' });
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = {};
      const next = jest.fn();

      await new Promise(resolve => setTimeout(resolve, 1100));

      await authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401
      }));
    });

    it('should return 401 if user not found', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const token = jwt.sign({ id: fakeId, role: 'user' }, config.JWT_SECRET, { expiresIn: '1h' });
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = {};
      const next = jest.fn();

      await authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401,
        message: 'Invalid token. User not found.'
      }));
    });

    it('should pass generic errors to next', async () => {
      const user = await User.create({ name: 'Admin', email: 'admin@test.com', password: 'password123', role: 'admin' });
      const token = generateToken(user._id, 'admin');
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = {};
      const next = jest.fn();

      const originalFindById = User.findById;
      User.findById = jest.fn().mockRejectedValue(new Error('Database connection lost'));

      await authenticate(req, res, next);

      User.findById = originalFindById;

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        message: 'Database connection lost'
      }));
    });
  });

  describe('authorize', () => {
    it('should call next if user has required role', () => {
      const req = { user: { id: '1', role: 'admin' } };
      const res = {};
      const next = jest.fn();

      const middleware = authorize('admin');
      middleware(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });

    it('should return 403 if user does not have required role', () => {
      const req = { user: { id: '2', role: 'user' } };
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
      const req = { user: { id: '1', role: 'user' } };
      const res = {};
      const next = jest.fn();

      const middleware = authorize('admin', 'user');
      middleware(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });
  });

  describe('optionalAuth', () => {
    it('should call next without user if no token', async () => {
      const req = { headers: {} };
      const res = {};
      const next = jest.fn();

      await optionalAuth(req, res, next);

      expect(next).toHaveBeenCalledWith();
      expect(req.user).toBeUndefined();
    });

    it('should attach user if valid token', async () => {
      const user = await User.create({ name: 'Admin', email: 'admin@test.com', password: 'password123', role: 'admin' });
      const token = generateToken(user._id, 'admin');
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = {};
      const next = jest.fn();

      await optionalAuth(req, res, next);

      expect(next).toHaveBeenCalledWith();
      expect(req.user).toBeDefined();
    });

    it('should call next without user for invalid token', async () => {
      const req = { headers: { authorization: 'Bearer invalid' } };
      const res = {};
      const next = jest.fn();

      await optionalAuth(req, res, next);

      expect(next).toHaveBeenCalledWith();
      expect(req.user).toBeUndefined();
    });

    it('should not attach user if user not found in db', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const token = jwt.sign({ id: fakeId, role: 'user' }, config.JWT_SECRET, { expiresIn: '1h' });
      const req = { headers: { authorization: `Bearer ${token}` } };
      const res = {};
      const next = jest.fn();

      await optionalAuth(req, res, next);

      expect(next).toHaveBeenCalledWith();
      expect(req.user).toBeUndefined();
    });
  });
});
