const request = require('supertest');
const redis = require('../../src/config/redis');
const productService = require('../../src/services/productService');
const userService = require('../../src/services/userService');
const contactService = require('../../src/services/contactService');
const { seedDatabase } = require('../../src/utils/seedData');

let app;

describe('Product Endpoints', () => {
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

  describe('GET /api/products', () => {
    it('should return all products', async () => {
      const res = await request(app)
        .get('/api/products')
        .expect(200);

      expect(res.body).toHaveProperty('success', true);
      expect(res.body).toHaveProperty('data');
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body).toHaveProperty('pagination');
      expect(res.body.data.length).toBeGreaterThan(0);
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

    it('should sort products by price ascending', async () => {
      const res = await request(app)
        .get('/api/products?sort=asc&sortBy=price')
        .expect(200);

      expect(res.body.success).toBe(true);
      const prices = res.body.data.map(p => p.price);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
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
        .get('/api/products/search?q=Mouse')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data[0].name.toLowerCase()).toContain('mouse');
    });

    it('should filter products by category', async () => {
      const res = await request(app)
        .get('/api/products/search?category=Electronics')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });

    it('should filter by price range', async () => {
      const res = await request(app)
        .get('/api/products/search?minPrice=10&maxPrice=20')
        .expect(200);

      expect(res.body.success).toBe(true);
      res.body.data.forEach(product => {
        expect(product.price).toBeGreaterThanOrEqual(10);
        expect(product.price).toBeLessThanOrEqual(20);
      });
    });

    it('should filter by stock status', async () => {
      const res = await request(app)
        .get('/api/products/search?inStock=false')
        .expect(200);

      expect(res.body.success).toBe(true);
      res.body.data.forEach(product => {
        expect(product.inStock).toBe(false);
      });
    });
  });

  describe('GET /api/products/categories', () => {
    it('should return product categories', async () => {
      const res = await request(app)
        .get('/api/products/categories')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('POST /api/products', () => {
    let adminToken;

    beforeAll(async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'admin123'
        });

      adminToken = loginRes.body.data.token;
    });

    it('should create a new product when authenticated as admin', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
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
      expect(res.body.data).toHaveProperty('id');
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

    it('should return 403 when authenticated as non-admin', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'user@example.com',
          password: 'user123'
        });

      const userToken = loginRes.body.data.token;

      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Test Product',
          price: 99.99
        })
        .expect(403);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for invalid product data', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'T',
          price: -10
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/products/:id', () => {
    let adminToken;

    beforeAll(async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'admin123'
        });

      adminToken = loginRes.body.data.token;
    });

    it('should update a product when authenticated as admin', async () => {
      const res = await request(app)
        .put('/api/products/1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Mouse',
          price: 15
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('name', 'Updated Mouse');
      expect(res.body.data).toHaveProperty('price', 15);
    });

    it('should return 404 for non-existent product', async () => {
      const res = await request(app)
        .put('/api/products/999')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Product'
        })
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/products/:id', () => {
    let adminToken;

    beforeAll(async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'admin123'
        });

      adminToken = loginRes.body.data.token;
    });

    it('should delete a product when authenticated as admin', async () => {
      const createRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Product to Delete',
          price: 10
        });

      const productId = createRes.body.data.id;

      const res = await request(app)
        .delete(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);

      const getRes = await request(app)
        .get(`/api/products/${productId}`)
        .expect(404);

      expect(getRes.body.success).toBe(false);
    });

    it('should return 404 for non-existent product', async () => {
      const res = await request(app)
        .delete('/api/products/999')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });
});
