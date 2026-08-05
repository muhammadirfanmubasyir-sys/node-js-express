const request = require('supertest');
const { connect, disconnect, clearDatabase } = require('../setup');
const User = require('../../src/models/User');

let app;

beforeAll(async () => {
  await connect();
  app = require('../../src/app');
});

afterAll(async () => {
  await disconnect();
});

beforeEach(async () => {
  await clearDatabase();
  await User.create({ name: 'Admin', email: 'admin@example.com', password: 'admin1234', role: 'admin' });
  await User.create({ name: 'User', email: 'user@example.com', password: 'user12345', role: 'user' });
});

describe('Authentication Endpoints', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: `test${Date.now()}@example.com`,
          password: 'password123',
          confirmPassword: 'password123'
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('user');
      expect(res.body.data).toHaveProperty('token');
    });

    it('should return 400 for duplicate email', async () => {
      const email = `dup${Date.now()}@example.com`;
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'User1', email, password: 'password123', confirmPassword: 'password123' });

      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'User2', email, password: 'password123', confirmPassword: 'password123' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for mismatched passwords', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test',
          email: `mismatch${Date.now()}@example.com`,
          password: 'password123',
          confirmPassword: 'password456'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for invalid email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: 'invalid', password: 'password123', confirmPassword: 'password123' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for short name', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'A', email: `short${Date.now()}@example.com`, password: 'password123', confirmPassword: 'password123' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for short password', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: `shortpass${Date.now()}@example.com`, password: 'short', confirmPassword: 'short' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@example.com', password: 'admin1234' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data.user).toHaveProperty('email', 'admin@example.com');
    });

    it('should return 401 for wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@example.com', password: 'wrong' })
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('should return 401 for non-existent user', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: 'pass' })
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for invalid email format', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'not-email', password: 'pass' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return current user profile', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@example.com', password: 'admin1234' });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toHaveProperty('email', 'admin@example.com');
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

    it('should return 401 with malformed header', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'InvalidFormat')
        .expect(401);

      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/auth/me', () => {
    it('should update user profile', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'user@example.com', password: 'user12345' });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .put('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Updated User' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toHaveProperty('name', 'Updated User');
    });

    it('should return 401 without token', async () => {
      const res = await request(app)
        .put('/api/auth/me')
        .send({ name: 'Test' })
        .expect(401);

      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/auth/password', () => {
    it('should change password', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'user@example.com', password: 'user12345' });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'user12345',
          newPassword: 'newpass1234',
          confirmNewPassword: 'newpass1234'
        })
        .expect(200);

      expect(res.body.success).toBe(true);
    });

    it('should return 400 for mismatched new passwords', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@example.com', password: 'admin1234' });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'admin1234',
          newPassword: 'newpass1234',
          confirmNewPassword: 'newpass5678'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 401 for wrong current password', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@example.com', password: 'admin1234' });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'wrongpassword',
          newPassword: 'newpass1234',
          confirmNewPassword: 'newpass1234'
        })
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('should return 401 without token', async () => {
      const res = await request(app)
        .put('/api/auth/password')
        .send({ currentPassword: 'x', newPassword: 'y', confirmNewPassword: 'y' })
        .expect(401);

      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/register-admin', () => {
    it('should register admin when authenticated as admin', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@example.com', password: 'admin1234' });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .post('/api/auth/register-admin')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'New Admin',
          email: `newadmin${Date.now()}@example.com`,
          password: 'admin1234',
          confirmPassword: 'admin1234'
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toHaveProperty('role', 'admin');
    });

    it('should return 401 without token', async () => {
      const res = await request(app)
        .post('/api/auth/register-admin')
        .send({ name: 'Admin', email: 'admin2@example.com', password: 'admin1234', confirmPassword: 'admin1234' })
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('should return 403 for non-admin user', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@example.com', password: 'admin1234' });

      const adminToken = loginRes.body.data.token;

      const registerRes = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Regular User',
          email: `regular${Date.now()}@example.com`,
          password: 'password123',
          confirmPassword: 'password123'
        });

      const userToken = registerRes.body.data.token;

      const res = await request(app)
        .post('/api/auth/register-admin')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Admin', email: `admin3${Date.now()}@example.com`, password: 'admin1234', confirmPassword: 'admin1234' })
        .expect(403);

      expect(res.body.success).toBe(false);
    });
  });
});
