const { connect, disconnect, clearDatabase } = require('../setup');
const User = require('../../src/models/User');
const controller = require('../../src/controllers/authController');
const { waitForResponse } = require('../helpers');

describe('Auth Controller', () => {
  let req, res, next;

  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await disconnect();
  });

  beforeEach(async () => {
    await clearDatabase();
    req = { body: {}, user: {}, params: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  describe('register', () => {
    it('should register a new user', async () => {
      req.body = {
        name: 'New User',
        email: `new${Date.now()}@example.com`,
        password: 'password123',
        confirmPassword: 'password123'
      };
      controller.register(req, res, next);
      await waitForResponse(res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          user: expect.objectContaining({ name: 'New User' }),
          token: expect.any(String)
        })
      }));
    });

    it('should return 400 for mismatched passwords', async () => {
      req.body = {
        name: 'Test',
        email: 'test@example.com',
        password: 'pass1234',
        confirmPassword: 'pass5678'
      };
      controller.register(req, res, next);
      await waitForResponse(res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400,
        message: 'Passwords do not match'
      }));
    });

    it('should return 400 for existing email', async () => {
      await User.create({ name: 'Admin', email: 'admin@example.com', password: 'password123', role: 'admin' });
      req.body = {
        name: 'Admin',
        email: 'admin@example.com',
        password: 'password123',
        confirmPassword: 'password123'
      };
      controller.register(req, res, next);
      await waitForResponse(res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400,
        message: 'User with this email already exists'
      }));
    });
  });

  describe('login', () => {
    it('should login with valid credentials', async () => {
      await User.create({ name: 'Admin', email: 'admin@example.com', password: 'password123', role: 'admin' });
      req.body = { email: 'admin@example.com', password: 'password123' };
      controller.login(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          user: expect.objectContaining({ email: 'admin@example.com' }),
          token: expect.any(String)
        })
      }));
    });

    it('should return 401 for wrong password', async () => {
      await User.create({ name: 'Admin', email: 'admin@example.com', password: 'password123', role: 'admin' });
      req.body = { email: 'admin@example.com', password: 'wrongpassword' };
      controller.login(req, res, next);
      await waitForResponse(res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401
      }));
    });

    it('should return 401 for non-existent user', async () => {
      req.body = { email: 'nobody@example.com', password: 'password123' };
      controller.login(req, res, next);
      await waitForResponse(res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401
      }));
    });
  });

  describe('getMe', () => {
    it('should return current user', async () => {
      req.user = { id: '1', name: 'Admin', email: 'admin@example.com', role: 'admin' };
      controller.getMe(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: { user: req.user }
      }));
    });
  });

  describe('updateProfile', () => {
    it('should update user profile', async () => {
      const user = await User.create({ name: 'Admin', email: 'admin@example.com', password: 'password123', role: 'admin' });
      req.user = { id: user._id, name: 'Admin', email: 'admin@example.com', role: 'admin' };
      req.body = { name: 'Updated Admin' };
      controller.updateProfile(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          user: expect.objectContaining({ name: 'Updated Admin' })
        })
      }));
    });

    it('should update only email when name is not provided', async () => {
      const user = await User.create({ name: 'Admin', email: 'admin@example.com', password: 'password123', role: 'admin' });
      req.user = { id: user._id, name: 'Admin', email: 'admin@example.com', role: 'admin' };
      req.body = { email: 'newemail@example.com' };
      controller.updateProfile(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          user: expect.objectContaining({ email: 'newemail@example.com' })
        })
      }));
    });

    it('should return 404 for non-existent user', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      req.user = { id: fakeId, name: 'Ghost', email: 'ghost@example.com', role: 'user' };
      req.body = { name: 'Updated' };
      controller.updateProfile(req, res, next);
      await waitForResponse(res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 404,
        message: 'User not found'
      }));
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const user = await User.create({ name: 'Admin', email: 'admin@example.com', password: 'password123', role: 'admin' });
      req.user = { id: user._id, role: 'admin' };
      req.body = {
        currentPassword: 'password123',
        newPassword: 'newpassword123',
        confirmNewPassword: 'newpassword123'
      };
      controller.changePassword(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        message: 'Password changed successfully'
      }));
    });

    it('should return 400 when new passwords do not match', async () => {
      const user = await User.create({ name: 'Admin', email: 'admin@example.com', password: 'password123', role: 'admin' });
      req.user = { id: user._id, role: 'admin' };
      req.body = {
        currentPassword: 'password123',
        newPassword: 'newpass1234',
        confirmNewPassword: 'newpass5678'
      };
      controller.changePassword(req, res, next);
      await waitForResponse(res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400,
        message: 'New passwords do not match'
      }));
    });

    it('should return 401 for wrong current password', async () => {
      const user = await User.create({ name: 'Admin', email: 'admin@example.com', password: 'password123', role: 'admin' });
      req.user = { id: user._id, role: 'admin' };
      req.body = {
        currentPassword: 'wrongpassword',
        newPassword: 'newpassword123',
        confirmNewPassword: 'newpassword123'
      };
      controller.changePassword(req, res, next);
      await waitForResponse(res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401,
        message: 'Current password is incorrect'
      }));
    });

    it('should return 404 for non-existent user', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      req.user = { id: fakeId, role: 'user' };
      req.body = {
        currentPassword: 'password123',
        newPassword: 'newpassword123',
        confirmNewPassword: 'newpassword123'
      };
      controller.changePassword(req, res, next);
      await waitForResponse(res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 404,
        message: 'User not found'
      }));
    });
  });

  describe('registerAdmin', () => {
    it('should register a new admin', async () => {
      req.body = {
        name: 'New Admin',
        email: `newadmin${Date.now()}@example.com`,
        password: 'password123',
        confirmPassword: 'password123'
      };
      controller.registerAdmin(req, res, next);
      await waitForResponse(res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          user: expect.objectContaining({ role: 'admin' }),
          token: expect.any(String)
        })
      }));
    });

    it('should return 400 for mismatched passwords', async () => {
      req.body = {
        name: 'Admin',
        email: 'admin@example.com',
        password: 'pass1234',
        confirmPassword: 'pass5678'
      };
      controller.registerAdmin(req, res, next);
      await waitForResponse(res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400
      }));
    });

    it('should return 400 for existing email', async () => {
      await User.create({ name: 'Admin', email: 'admin@example.com', password: 'password123', role: 'admin' });
      req.body = {
        name: 'Admin',
        email: 'admin@example.com',
        password: 'password123',
        confirmPassword: 'password123'
      };
      controller.registerAdmin(req, res, next);
      await waitForResponse(res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400
      }));
    });
  });
});
