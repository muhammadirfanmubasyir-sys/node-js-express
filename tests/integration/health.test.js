const request = require('supertest');
const app = require('../../src/server');

describe('Health Endpoints', () => {
  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await request(app)
        .get('/health')
        .expect(200);

      expect(res.body).toHaveProperty('status', 'OK');
      expect(res.body).toHaveProperty('uptime');
      expect(res.body).toHaveProperty('timestamp');
      expect(res.body).toHaveProperty('system');
      expect(res.body).toHaveProperty('process');
    });
  });

  describe('GET /health/ready', () => {
    it('should return readiness status', async () => {
      const res = await request(app)
        .get('/health/ready')
        .expect(200);

      expect(res.body).toHaveProperty('status', 'ready');
      expect(res.body).toHaveProperty('services');
    });
  });

  describe('GET /health/live', () => {
    it('should return liveness status', async () => {
      const res = await request(app)
        .get('/health/live')
        .expect(200);

      expect(res.body).toHaveProperty('status', 'alive');
    });
  });
});
