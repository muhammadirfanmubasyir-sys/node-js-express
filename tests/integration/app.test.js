const request = require('supertest');
const { connect, disconnect } = require('../setup');

let app;

beforeAll(async () => {
  await connect();
  app = require('../../src/app');
});

afterAll(async () => {
  await disconnect();
});

describe('App Integration', () => {
  describe('GET /', () => {
    it('should serve index.html from static files', async () => {
      const res = await request(app)
        .get('/')
        .expect(200);

      expect(res.headers['content-type']).toMatch(/html/);
      expect(res.text).toContain('<!DOCTYPE html>');
    });
  });

  describe('GET /api/docs.json', () => {
    it('should return swagger spec', async () => {
      const res = await request(app)
        .get('/api/docs.json')
        .expect(200);

      expect(res.body).toHaveProperty('openapi');
      expect(res.body).toHaveProperty('info');
      expect(res.body).toHaveProperty('paths');
    });
  });

  describe('404 handler', () => {
    it('should return 404 for unknown routes', async () => {
      const res = await request(app)
        .get('/nonexistent-route')
        .expect(404);

      expect(res.body.success).toBe(false);
      expect(res.body.error).toHaveProperty('message');
    });
  });

  describe('Static files', () => {
    it('should serve index.html', async () => {
      const res = await request(app)
        .get('/index.html')
        .expect(200);

      expect(res.headers['content-type']).toMatch(/html/);
    });
  });
});
