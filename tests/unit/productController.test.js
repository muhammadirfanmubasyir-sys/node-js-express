const { connect, disconnect, clearDatabase } = require('../setup');
const Product = require('../../src/models/Product');
const controller = require('../../src/controllers/productController');
const { waitForResponse } = require('../helpers');

describe('Product Controller', () => {
  let req, res, next;

  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await disconnect();
  });

  beforeEach(async () => {
    await clearDatabase();
    await Product.insertMany([
      { name: 'Mouse', price: 10, description: 'Wireless mouse', category: 'Electronics', inStock: true },
      { name: 'Laptop', price: 20, description: 'Gaming laptop', category: 'Electronics', inStock: true },
      { name: 'Monitor', price: 30, description: '4K monitor', category: 'Electronics', inStock: true },
      { name: 'Keyboard', price: 15, description: 'Mechanical keyboard', category: 'Electronics', inStock: false },
      { name: 'Headphones', price: 25, description: 'Noise cancelling headphones', category: 'Electronics', inStock: true }
    ]);
    req = { query: {}, params: {}, body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  describe('getProducts', () => {
    it('should return paginated products', async () => {
      req.query = { page: 1, limit: 10, sort: 'asc', sortBy: 'name' };
      controller.getProducts(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.any(Array),
        pagination: expect.objectContaining({
          page: 1,
          limit: 10
        })
      }));
    });

    it('should handle desc sort', async () => {
      req.query = { sort: 'desc', sortBy: 'price' };
      controller.getProducts(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalled();
    });
  });

  describe('getProductById', () => {
    it('should return a product by ID', async () => {
      const product = await Product.findOne({ name: 'Mouse' });
      req.params = { id: product._id.toString() };
      controller.getProductById(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({ name: 'Mouse' })
      }));
    });

    it('should return 404 for non-existent product', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      req.params = { id: fakeId };
      controller.getProductById(req, res, next);
      await waitForResponse(res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 404
      }));
    });
  });

  describe('createProduct', () => {
    it('should create a new product', async () => {
      req.body = {
        name: 'New Product',
        price: 49.99,
        description: 'Test',
        category: 'Test',
        inStock: true
      };
      controller.createProduct(req, res, next);
      await waitForResponse(res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({ name: 'New Product' })
      }));
    });

    it('should return 400 for duplicate product name', async () => {
      req.body = { name: 'Mouse', price: 10 };
      controller.createProduct(req, res, next);
      await waitForResponse(res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400
      }));
    });

    it('should use defaults for optional fields', async () => {
      req.body = { name: 'Minimal Product', price: 5 };
      controller.createProduct(req, res, next);
      await waitForResponse(res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      const call = res.json.mock.calls[0][0];
      expect(call.data.category).toBe('General');
      expect(call.data.inStock).toBe(true);
    });
  });

  describe('updateProduct', () => {
    it('should update an existing product', async () => {
      const product = await Product.findOne({ name: 'Mouse' });
      req.params = { id: product._id.toString() };
      req.body = { name: 'Updated Mouse' };
      controller.updateProduct(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({ name: 'Updated Mouse' })
      }));
    });

    it('should return 404 for non-existent product', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      req.params = { id: fakeId };
      req.body = { name: 'Updated' };
      controller.updateProduct(req, res, next);
      await waitForResponse(res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 404
      }));
    });
  });

  describe('deleteProduct', () => {
    it('should delete an existing product', async () => {
      const product = await Product.findOne({ name: 'Mouse' });
      req.params = { id: product._id.toString() };
      controller.deleteProduct(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        message: 'Product deleted successfully'
      }));
    });

    it('should return 404 for non-existent product', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      req.params = { id: fakeId };
      controller.deleteProduct(req, res, next);
      await waitForResponse(res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 404
      }));
    });
  });

  describe('searchProducts', () => {
    it('should search by name', async () => {
      req.query = { q: 'mouse' };
      controller.searchProducts(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.any(Array)
      }));
    });

    it('should filter by category', async () => {
      req.query = { category: 'Electronics' };
      controller.searchProducts(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalled();
    });

    it('should filter by minPrice', async () => {
      req.query = { minPrice: '20' };
      controller.searchProducts(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalled();
    });

    it('should filter by maxPrice', async () => {
      req.query = { maxPrice: '15' };
      controller.searchProducts(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalled();
    });

    it('should filter by inStock true', async () => {
      req.query = { inStock: 'true' };
      controller.searchProducts(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalled();
    });

    it('should filter by inStock false', async () => {
      req.query = { inStock: 'false' };
      controller.searchProducts(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalled();
    });

    it('should combine multiple filters', async () => {
      req.query = { q: 'mouse', category: 'Electronics', minPrice: '5', maxPrice: '15' };
      controller.searchProducts(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalled();
    });

    it('should return all products with no filters', async () => {
      req.query = {};
      controller.searchProducts(req, res, next);
      await waitForResponse(res, next);

      const call = res.json.mock.calls[0][0];
      expect(call.data.length).toBe(5);
    });
  });

  describe('getCategories', () => {
    it('should return unique categories', async () => {
      controller.getCategories(req, res, next);
      await waitForResponse(res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.any(Array)
      }));
    });
  });
});
