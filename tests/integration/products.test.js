const request = require('supertest');
const { connect, disconnect, clearDatabase } = require('../setup');
const Product = require('../../src/models/Product');
const User = require('../../src/models/User');

let app;

beforeAll(async () => {
  await connect();
  app = require('../../src/app');
});

afterAll(async () => {
  await disconnect();
});

describe('Product Endpoints', () => {
  let adminToken;

  beforeAll(async () => {
    await User.create({ name: 'Admin', email: 'admin@example.com', password: 'admin1234', role: 'admin' });
    await User.create({ name: 'User', email: 'user@example.com', password: 'user12345', role: 'user' });
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'admin1234' });
    adminToken = loginRes.body.data.token;
  });

  beforeEach(async () => {
    await Product.deleteMany({});
    await Product.insertMany([
      { name: 'Mouse', price: 10, description: 'Wireless mouse', category: 'Electronics', inStock: true },
      { name: 'Laptop', price: 20, description: 'Gaming laptop', category: 'Electronics', inStock: true },
      { name: 'Monitor', price: 30, description: '4K monitor', category: 'Electronics', inStock: true },
      { name: 'Keyboard', price: 15, description: 'Mechanical keyboard', category: 'Electronics', inStock: false },
      { name: 'Headphones', price: 25, description: 'Noise cancelling headphones', category: 'Electronics', inStock: true }
    ]);
  });

  describe('GET /api/products', () => {
    it('should return all products', async () => {
      const res = await request(app)
        .get('/api/products')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body).toHaveProperty('pagination');
      expect(res.body).toHaveProperty('total');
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

    it('should sort products descending by price', async () => {
      const res = await request(app)
        .get('/api/products?sort=desc&sortBy=price')
        .expect(200);

      expect(res.body.success).toBe(true);
      const prices = res.body.data.map(p => p.price);
      expect(prices).toEqual([...prices].sort((a, b) => b - a));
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

    it('should filter by category', async () => {
      const res = await request(app)
        .get('/api/products/search?category=Electronics')
        .expect(200);

      expect(res.body.success).toBe(true);
    });

    it('should filter by minPrice', async () => {
      const res = await request(app)
        .get('/api/products/search?minPrice=20')
        .expect(200);

      expect(res.body.success).toBe(true);
      res.body.data.forEach(p => expect(p.price).toBeGreaterThanOrEqual(20));
    });

    it('should filter by maxPrice', async () => {
      const res = await request(app)
        .get('/api/products/search?maxPrice=15')
        .expect(200);

      expect(res.body.success).toBe(true);
      res.body.data.forEach(p => expect(p.price).toBeLessThanOrEqual(15));
    });

    it('should filter by inStock', async () => {
      const res = await request(app)
        .get('/api/products/search?inStock=true')
        .expect(200);

      expect(res.body.success).toBe(true);
      res.body.data.forEach(p => expect(p.inStock).toBe(true));
    });

    it('should combine filters', async () => {
      const res = await request(app)
        .get('/api/products/search?category=Electronics&minPrice=10&maxPrice=30')
        .expect(200);

      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/products/categories', () => {
    it('should return categories', async () => {
      const res = await request(app)
        .get('/api/products/categories')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/products/:id', () => {
    it('should return a product by ID', async () => {
      const product = await Product.findOne({ name: 'Mouse' });
      const res = await request(app)
        .get(`/api/products/${product._id}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('name', 'Mouse');
    });

    it('should return 404 for non-existent product', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app)
        .get(`/api/products/${fakeId}`)
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/products', () => {
    it('should create a new product when authenticated as admin', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Integration Test Product',
          price: 49.99,
          description: 'Test description',
          category: 'Test'
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('name', 'Integration Test Product');
    });

    it('should return 401 without token', async () => {
      const res = await request(app)
        .post('/api/products')
        .send({ name: 'Test', price: 10 })
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('should return 403 for non-admin user', async () => {
      const userLogin = await request(app)
        .post('/api/auth/login')
        .send({ email: 'user@example.com', password: 'user12345' });

      const userToken = userLogin.body.data.token;

      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Test', price: 10 })
        .expect(403);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for invalid product data', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'T', price: -10 })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for duplicate product name', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Mouse', price: 10 })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/products/:id', () => {
    it('should update a product when authenticated as admin', async () => {
      const product = await Product.findOne({ name: 'Laptop' });
      const res = await request(app)
        .put(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Laptop' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('name', 'Updated Laptop');
    });

    it('should return 401 without token', async () => {
      const product = await Product.findOne({ name: 'Laptop' });
      const res = await request(app)
        .put(`/api/products/${product._id}`)
        .send({ name: 'Updated' })
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('should return 404 for non-existent product', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app)
        .put(`/api/products/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated' })
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/products/:id', () => {
    it('should delete a product when authenticated as admin', async () => {
      const product = await Product.findOne({ name: 'Monitor' });
      const res = await request(app)
        .delete(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Product deleted successfully');
    });

    it('should return 401 without token', async () => {
      const product = await Product.findOne({ name: 'Keyboard' });
      const res = await request(app)
        .delete(`/api/products/${product._id}`)
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('should return 404 for non-existent product', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app)
        .delete(`/api/products/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });
});
