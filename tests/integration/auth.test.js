const request = require('supertest');
const redis = require('../../src/config/redis');
const productService = require('../../src/services/productService');
const userService = require('../../src/services/userService');
const { seedDatabase } = require('../../src/utils/seedData');

let app;

describe('Authentication Endpoints', () => {
  beforeAll(async () => {
    await redis.ping();
    await productService.clearAll();
    await userService.clearAll();
    await seedDatabase();
    app = require('../../src/server');
  });

  afterAll(async () => {
    await redis.quit();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
          confirmPassword: 'password123'
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('user');
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data.user).toHaveProperty('name', 'Test User');
      expect(res.body.data.user).toHaveProperty('email', 'test@example.com');
    });

    it('should return 400 for duplicate email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Another User',
          email: 'test@example.com',
          password: 'password123',
          confirmPassword: 'password123'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for mismatched passwords', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'new@example.com',
          password: 'password123',
          confirmPassword: 'password456'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for invalid email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'invalid-email',
          password: 'password123',
          confirmPassword: 'password123'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for short password', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'short@example.com',
          password: '123',
          confirmPassword: '123'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'admin123'
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('user');
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data.user).toHaveProperty('email', 'admin@example.com');
      expect(res.body.data.user).toHaveProperty('role', 'admin');
    });

    it('should return 401 for invalid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'wrongpassword'
        })
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('should return 401 for non-existent user', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123'
        })
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('should login with user credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'user@example.com',
          password: 'user123'
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toHaveProperty('role', 'user');
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return current user profile', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'admin123'
        });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('user');
      expect(res.body.data.user).toHaveProperty('email', 'admin@example.com');
      expect(res.body.data.user).not.toHaveProperty('password');
    });

    it('should return 401 without token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('should return 401 with invalid token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('should return 401 with expired token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sZSI6ImFkbWluIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE1MTYyMzkwMjJ9.invalid')
        .expect(401);

      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/auth/me', () => {
    it('should update user profile', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'user@example.com',
          password: 'user123'
        });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .put('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Updated User'
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toHaveProperty('name', 'Updated User');
    });

    it('should return 401 without token', async () => {
      const res = await request(app)
        .put('/api/auth/me')
        .send({
          name: 'Updated User'
        })
        .expect(401);

      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/auth/password', () => {
    it('should change password', async () => {
      // Use a unique email for this test
      const uniqueEmail = `pwdtest${Date.now()}@example.com`;
      
      // Register a new user for this test
      await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Password Test User',
          email: uniqueEmail,
          password: 'oldpassword123',
          confirmPassword: 'oldpassword123'
        });

      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: uniqueEmail,
          password: 'oldpassword123'
        });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'oldpassword123',
          newPassword: 'newpassword123',
          confirmNewPassword: 'newpassword123'
        })
        .expect(200);

      expect(res.body.success).toBe(true);

      const loginRes2 = await request(app)
        .post('/api/auth/login')
        .send({
          email: uniqueEmail,
          password: 'newpassword123'
        })
        .expect(200);

      expect(loginRes2.body.success).toBe(true);
    });

    it('should return 401 for wrong current password', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'admin123'
        });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'wrongpassword',
          newPassword: 'newpassword123',
          confirmNewPassword: 'newpassword123'
        })
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for mismatched new passwords', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'admin123'
        });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'admin123',
          newPassword: 'newpassword123',
          confirmNewPassword: 'differentpassword'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });
});
