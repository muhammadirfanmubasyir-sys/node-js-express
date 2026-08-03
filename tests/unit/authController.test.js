describe('Auth Controller', () => {
  let controller;
  let authModule;
  let req, res, next;

  beforeEach(() => {
    jest.resetModules();
    authModule = require('../../src/middleware/auth');
    controller = require('../../src/controllers/authController');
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
      await controller.register(req, res, next);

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
        password: 'pass1',
        confirmPassword: 'pass2'
      };
      await controller.register(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400,
        message: 'Passwords do not match'
      }));
    });

    it('should return 400 for existing email', async () => {
      req.body = {
        name: 'Admin',
        email: 'admin@example.com',
        password: 'password123',
        confirmPassword: 'password123'
      };
      await controller.register(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400,
        message: 'User with this email already exists'
      }));
    });
  });

  describe('login', () => {
    it('should login with valid credentials', async () => {
      req.body = { email: 'admin@example.com', password: 'admin123' };
      await controller.login(req, res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          user: expect.objectContaining({ email: 'admin@example.com' }),
          token: expect.any(String)
        })
      }));
    });

    it('should return 401 for wrong password', async () => {
      req.body = { email: 'admin@example.com', password: 'wrong' };
      await controller.login(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401
      }));
    });

    it('should return 401 for non-existent user', async () => {
      req.body = { email: 'nobody@example.com', password: 'pass' };
      await controller.login(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401
      }));
    });
  });

  describe('getMe', () => {
    it('should return current user', async () => {
      req.user = { id: 1, name: 'Admin', email: 'admin@example.com', role: 'admin' };
      await controller.getMe(req, res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: { user: req.user }
      }));
    });
  });

  describe('updateProfile', () => {
    it('should update user profile', async () => {
      req.user = { id: 1, name: 'Admin', email: 'admin@example.com', role: 'admin' };
      req.body = { name: 'Updated Admin' };
      await controller.updateProfile(req, res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          user: expect.objectContaining({ name: 'Updated Admin' })
        })
      }));
    });

    it('should update email', async () => {
      req.user = { id: 1, name: 'Admin', email: 'admin@example.com', role: 'admin' };
      req.body = { email: 'newadmin@example.com' };
      await controller.updateProfile(req, res, next);

      expect(res.json).toHaveBeenCalled();
    });

    it('should return 404 for non-existent user', async () => {
      req.user = { id: 9999, name: 'Ghost', email: 'ghost@example.com', role: 'user' };
      req.body = { name: 'Updated' };
      await controller.updateProfile(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 404,
        message: 'User not found'
      }));
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      req.user = { id: 1, role: 'admin' };
      req.body = {
        currentPassword: 'admin123',
        newPassword: 'newpassword123',
        confirmNewPassword: 'newpassword123'
      };
      await controller.changePassword(req, res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        message: 'Password changed successfully'
      }));
    });

    it('should return 400 when new passwords do not match', async () => {
      req.user = { id: 1, role: 'admin' };
      req.body = {
        currentPassword: 'admin123',
        newPassword: 'newpass1',
        confirmNewPassword: 'newpass2'
      };
      await controller.changePassword(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400,
        message: 'New passwords do not match'
      }));
    });

    it('should return 401 for wrong current password', async () => {
      req.user = { id: 1, role: 'admin' };
      req.body = {
        currentPassword: 'wrongpassword',
        newPassword: 'newpassword123',
        confirmNewPassword: 'newpassword123'
      };
      await controller.changePassword(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 401,
        message: 'Current password is incorrect'
      }));
    });

    it('should return 404 for non-existent user', async () => {
      req.user = { id: 9999, role: 'user' };
      req.body = {
        currentPassword: 'pass',
        newPassword: 'newpass123',
        confirmNewPassword: 'newpass123'
      };
      await controller.changePassword(req, res, next);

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
        password: 'admin123',
        confirmPassword: 'admin123'
      };
      await controller.registerAdmin(req, res, next);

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
        password: 'pass1',
        confirmPassword: 'pass2'
      };
      await controller.registerAdmin(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400
      }));
    });

    it('should return 400 for existing email', async () => {
      req.body = {
        name: 'Admin',
        email: 'admin@example.com',
        password: 'admin123',
        confirmPassword: 'admin123'
      };
      await controller.registerAdmin(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400
      }));
    });
  });
});
