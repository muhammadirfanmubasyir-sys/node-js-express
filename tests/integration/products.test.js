const request = require('supertest');
const app = require('../../src/server');

describe('Product Endpoints', () => {
  describe('GET /api/products', () => {
    it('should return all products', async () => {
      const res = await request(app)
        .get('/api/products')
        .expect(200);

      expect(res.body).toHaveProperty('success', true);
      expect(res.body).toHaveProperty('data');
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body).toHaveProperty('pagination');
    });

    it('should return paginated products', async () => {
      const res = await request(app)
        .get('/api/products?page=1&limit=2')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeLessThanOrEqual(2);
      expect(res.body.pagination.page).toBe(1);
      expect(res.body.pagination.limit).toBe(2);
    });
  });

  describe('GET /api/products/:id', () => {
    it('should return a product by ID', async () => {
      const res = await request(app)
        .get('/api/products/1')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id', 1);
      expect(res.body.data).toHaveProperty('name');
      expect(res.body.data).toHaveProperty('price');
    });

    it('should return 404 for non-existent product', async () => {
      const res = await request(app)
        .get('/api/products/999')
        .expect(404);

      expect(res.body.success).toBe(false);
      expect(res.body.error).toHaveProperty('message');
    });

    it('should return 400 for invalid product ID', async () => {
      const res = await request(app)
        .get('/api/products/invalid')
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/products/search', () => {
    it('should search products by name', async () => {
      const res = await request(app)
        .get('/api/products/search?q=mouse')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should filter products by category', async () => {
      const res = await request(app)
        .get('/api/products/search?category=Electronics')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('POST /api/products', () => {
    it('should create a new product when authenticated', async () => {
      // First login to get token
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'admin123'
        });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Test Product',
          price: 99.99,
          description: 'Test description',
          category: 'Test Category'
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('name', 'Test Product');
      expect(res.body.data).toHaveProperty('price', 99.99);
    });

    it('should return 401 when not authenticated', async () => {
      const res = await request(app)
        .post('/api/products')
        .send({
          name: 'Test Product',
          price: 99.99
        })
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for invalid product data', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'admin123'
        });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'T', // Too short
          price: -10 // Invalid price
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });
});
