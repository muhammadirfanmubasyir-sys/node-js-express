const request = require('supertest');
const { connect, disconnect, clearDatabase } = require('../setup');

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
});

describe('Contact Endpoints', () => {
  describe('POST /api/contact', () => {
    it('should submit contact form', async () => {
      const res = await request(app)
        .post('/api/contact')
        .send({
          name: 'John Doe',
          email: 'john@example.com',
          message: 'Hello, I would like to inquire about your services.'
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
        .send({ email: 'john@example.com', message: 'Hello, this is a test message.' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for invalid email', async () => {
      const res = await request(app)
        .post('/api/contact')
        .send({ name: 'John', email: 'invalid', message: 'Hello, this is a test message.' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for short message', async () => {
      const res = await request(app)
        .post('/api/contact')
        .send({ name: 'John', email: 'john@example.com', message: 'Hi' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for empty body', async () => {
      const res = await request(app)
        .post('/api/contact')
        .send({})
        .expect(400);

      expect(res.body.success).toBe(false);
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
