const request = require('supertest');
const redis = require('../../src/config/redis');
const productService = require('../../src/services/productService');
const userService = require('../../src/services/userService');
const contactService = require('../../src/services/contactService');
const { seedDatabase } = require('../../src/utils/seedData');

let app;

describe('Contact Endpoints', () => {
  beforeAll(async () => {
    await redis.ping();
    await productService.clearAll();
    await userService.clearAll();
    await contactService.clearAll();
    await seedDatabase();
    app = require('../../src/server');
  });

  afterAll(async () => {
    await redis.quit();
  });

  describe('POST /api/contact', () => {
    it('should submit a contact form', async () => {
      const res = await request(app)
        .post('/api/contact')
        .send({
          name: 'John Doe',
          email: 'john@example.com',
          message: 'Hello, I have a question about your products.'
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('name', 'John Doe');
      expect(res.body.data).toHaveProperty('email', 'john@example.com');
      expect(res.body.data).toHaveProperty('submittedAt');
    });

    it('should return 400 for missing name', async () => {
      const res = await request(app)
        .post('/api/contact')
        .send({
          email: 'john@example.com',
          message: 'Hello, I have a question.'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for missing email', async () => {
      const res = await request(app)
        .post('/api/contact')
        .send({
          name: 'John Doe',
          message: 'Hello, I have a question.'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for invalid email', async () => {
      const res = await request(app)
        .post('/api/contact')
        .send({
          name: 'John Doe',
          email: 'invalid-email',
          message: 'Hello, I have a question.'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for missing message', async () => {
      const res = await request(app)
        .post('/api/contact')
        .send({
          name: 'John Doe',
          email: 'john@example.com'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for short message', async () => {
      const res = await request(app)
        .post('/api/contact')
        .send({
          name: 'John Doe',
          email: 'john@example.com',
          message: 'Hi'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should store contact in Redis', async () => {
      await request(app)
        .post('/api/contact')
        .send({
          name: 'Jane Doe',
          email: 'jane@example.com',
          message: 'This is a test message for storage.'
        })
        .expect(201);

      const count = await contactService.getCount();
      expect(count).toBeGreaterThan(0);
    });
  });

  describe('GET /api/contact', () => {
    it('should return contact information', async () => {
      const res = await request(app)
        .get('/api/contact')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('company');
      expect(res.body.data).toHaveProperty('email');
      expect(res.body.data).toHaveProperty('phone');
      expect(res.body.data).toHaveProperty('address');
      expect(res.body.data).toHaveProperty('social');
      expect(res.body.data).toHaveProperty('workingHours');
    });
  });
});
