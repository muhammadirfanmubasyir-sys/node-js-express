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

describe('Health Endpoints', () => {
  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await request(app)
        .get('/health')
        .expect(200);

      expect(res.body).toHaveProperty('message', 'OK');
      expect(res.body).toHaveProperty('uptime');
      expect(res.body).toHaveProperty('timestamp');
      expect(res.body).toHaveProperty('date');
      expect(res.body).toHaveProperty('system');
      expect(res.body).toHaveProperty('process');
    });

    it('should include system info', async () => {
      const res = await request(app)
        .get('/health')
        .expect(200);

      expect(res.body.system).toHaveProperty('platform');
      expect(res.body.system).toHaveProperty('totalMemory');
      expect(res.body.system).toHaveProperty('cpus');
    });

    it('should include process info', async () => {
      const res = await request(app)
        .get('/health')
        .expect(200);

      expect(res.body.process).toHaveProperty('pid');
      expect(res.body.process).toHaveProperty('nodeVersion');
      expect(res.body.process).toHaveProperty('memoryUsage');
    });
  });

  describe('GET /health/ready', () => {
    it('should return readiness status', async () => {
      const res = await request(app)
        .get('/health/ready')
        .expect(200);

      expect(res.body).toHaveProperty('status', 'ready');
      expect(res.body).toHaveProperty('services');
      expect(res.body.services).toHaveProperty('database');
      expect(res.body.services).toHaveProperty('cache');
      expect(res.body.services).toHaveProperty('api');
    });
  });

  describe('GET /health/live', () => {
    it('should return liveness status', async () => {
      const res = await request(app)
        .get('/health/live')
        .expect(200);

      expect(res.body).toHaveProperty('status', 'alive');
      expect(res.body).toHaveProperty('timestamp');
    });
  });
});
