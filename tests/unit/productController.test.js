describe('Product Controller', () => {
  let controller;
  let req, res, next;

  beforeEach(() => {
    jest.resetModules();
    controller = require('../../src/controllers/productController');
    req = { query: {}, params: {}, body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  describe('getProducts', () => {
    it('should return paginated products', async () => {
      req.query = { page: 1, limit: 10, sort: 'asc', sortBy: 'id' };
      await controller.getProducts(req, res, next);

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
      await controller.getProducts(req, res, next);

      expect(res.json).toHaveBeenCalled();
    });
  });

  describe('getProductById', () => {
    it('should return a product by ID', async () => {
      req.params = { id: '1' };
      await controller.getProductById(req, res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({ id: 1 })
      }));
    });

    it('should return 404 for non-existent product', async () => {
      req.params = { id: '999' };
      await controller.getProductById(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 404
      }));
    });

    it('should return 400 for invalid ID', async () => {
      req.params = { id: 'abc' };
      await controller.getProductById(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400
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
      await controller.createProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({ name: 'New Product' })
      }));
    });

    it('should return 400 for duplicate product name', async () => {
      req.body = { name: 'Mouse', price: 10 };
      await controller.createProduct(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400
      }));
    });

    it('should use defaults for optional fields', async () => {
      req.body = { name: 'Minimal Product', price: 5 };
      await controller.createProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      const call = res.json.mock.calls[0][0];
      expect(call.data.category).toBe('General');
      expect(call.data.inStock).toBe(true);
    });
  });

  describe('updateProduct', () => {
    it('should update an existing product', async () => {
      req.params = { id: '1' };
      req.body = { name: 'Updated Mouse' };
      await controller.updateProduct(req, res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({ name: 'Updated Mouse' })
      }));
    });

    it('should return 404 for non-existent product', async () => {
      req.params = { id: '999' };
      req.body = { name: 'Updated' };
      await controller.updateProduct(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 404
      }));
    });

    it('should return 400 for invalid ID', async () => {
      req.params = { id: 'abc' };
      await controller.updateProduct(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400
      }));
    });

    it('should preserve product ID', async () => {
      req.params = { id: '1' };
      req.body = { name: 'Updated', id: 999 };
      await controller.updateProduct(req, res, next);

      const call = res.json.mock.calls[0][0];
      expect(call.data.id).toBe(1);
    });
  });

  describe('deleteProduct', () => {
    it('should delete an existing product', async () => {
      req.params = { id: '1' };
      await controller.deleteProduct(req, res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        message: 'Product deleted successfully'
      }));
    });

    it('should return 404 for non-existent product', async () => {
      req.params = { id: '999' };
      await controller.deleteProduct(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 404
      }));
    });

    it('should return 400 for invalid ID', async () => {
      req.params = { id: 'abc' };
      await controller.deleteProduct(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400
      }));
    });
  });

  describe('searchProducts', () => {
    it('should search by name', async () => {
      req.query = { q: 'mouse' };
      await controller.searchProducts(req, res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.any(Array)
      }));
    });

    it('should filter by category', async () => {
      req.query = { category: 'Electronics' };
      await controller.searchProducts(req, res, next);

      expect(res.json).toHaveBeenCalled();
    });

    it('should filter by minPrice', async () => {
      req.query = { minPrice: '20' };
      await controller.searchProducts(req, res, next);

      expect(res.json).toHaveBeenCalled();
    });

    it('should filter by maxPrice', async () => {
      req.query = { maxPrice: '15' };
      await controller.searchProducts(req, res, next);

      expect(res.json).toHaveBeenCalled();
    });

    it('should filter by inStock true', async () => {
      req.query = { inStock: 'true' };
      await controller.searchProducts(req, res, next);

      expect(res.json).toHaveBeenCalled();
    });

    it('should filter by inStock false', async () => {
      req.query = { inStock: 'false' };
      await controller.searchProducts(req, res, next);

      expect(res.json).toHaveBeenCalled();
    });

    it('should combine multiple filters', async () => {
      req.query = { q: 'mouse', category: 'Electronics', minPrice: '5', maxPrice: '15' };
      await controller.searchProducts(req, res, next);

      expect(res.json).toHaveBeenCalled();
    });

    it('should return all products with no filters', async () => {
      req.query = {};
      await controller.searchProducts(req, res, next);

      const call = res.json.mock.calls[0][0];
      expect(call.data.length).toBe(5);
    });
  });

  describe('getCategories', () => {
    it('should return unique categories', async () => {
      await controller.getCategories(req, res, next);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.any(Array)
      }));
    });
  });
});
