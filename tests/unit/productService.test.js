const redis = require('../../src/config/redis');
const productService = require('../../src/services/productService');

describe('ProductService', () => {
  beforeAll(async () => {
    await redis.ping();
  });

  beforeEach(async () => {
    await productService.clearAll();
  });

  afterAll(async () => {
    await redis.quit();
  });

  describe('createProduct', () => {
    it('should create a new product', async () => {
      const productData = {
        name: 'Mouse',
        price: 10,
        description: 'Wireless mouse',
        category: 'Electronics',
        inStock: true
      };

      const product = await productService.createProduct(productData);

      expect(product).toHaveProperty('id');
      expect(product.name).toBe('Mouse');
      expect(product.price).toBe(10);
      expect(product.description).toBe('Wireless mouse');
      expect(product.category).toBe('Electronics');
      expect(product.inStock).toBe(true);
      expect(product).toHaveProperty('createdAt');
      expect(product).toHaveProperty('updatedAt');
    });

    it('should create product with default values', async () => {
      const productData = {
        name: 'Keyboard',
        price: 15
      };

      const product = await productService.createProduct(productData);

      expect(product.description).toBe('');
      expect(product.category).toBe('General');
      expect(product.inStock).toBe(true);
    });

    it('should increment product IDs', async () => {
      const product1 = await productService.createProduct({ name: 'Product 1', price: 10 });
      const product2 = await productService.createProduct({ name: 'Product 2', price: 20 });

      expect(product2.id).toBe(product1.id + 1);
    });
  });

  describe('getProductById', () => {
    it('should return a product by ID', async () => {
      const created = await productService.createProduct({
        name: 'Laptop',
        price: 999,
        description: 'Gaming laptop'
      });

      const product = await productService.getProductById(created.id);

      expect(product).not.toBeNull();
      expect(product.id).toBe(created.id);
      expect(product.name).toBe('Laptop');
      expect(product.price).toBe(999);
    });

    it('should return null for non-existent product', async () => {
      const product = await productService.getProductById(999);
      expect(product).toBeNull();
    });
  });

  describe('getAllProducts', () => {
    it('should return all products', async () => {
      await productService.createProduct({ name: 'Product 1', price: 10 });
      await productService.createProduct({ name: 'Product 2', price: 20 });
      await productService.createProduct({ name: 'Product 3', price: 30 });

      const result = await productService.getAllProducts(1, 10);

      expect(result.products).toHaveLength(3);
      expect(result.total).toBe(3);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it('should paginate products', async () => {
      await productService.createProduct({ name: 'Product 1', price: 10 });
      await productService.createProduct({ name: 'Product 2', price: 20 });
      await productService.createProduct({ name: 'Product 3', price: 30 });

      const result = await productService.getAllProducts(1, 2);

      expect(result.products).toHaveLength(2);
      expect(result.total).toBe(3);
      expect(result.totalPages).toBe(2);
    });

    it('should sort products by price ascending', async () => {
      await productService.createProduct({ name: 'Expensive', price: 100 });
      await productService.createProduct({ name: 'Cheap', price: 10 });
      await productService.createProduct({ name: 'Medium', price: 50 });

      const result = await productService.getAllProducts(1, 10, 'asc', 'price');

      expect(result.products[0].name).toBe('Cheap');
      expect(result.products[1].name).toBe('Medium');
      expect(result.products[2].name).toBe('Expensive');
    });

    it('should sort products by price descending', async () => {
      await productService.createProduct({ name: 'Expensive', price: 100 });
      await productService.createProduct({ name: 'Cheap', price: 10 });
      await productService.createProduct({ name: 'Medium', price: 50 });

      const result = await productService.getAllProducts(1, 10, 'desc', 'price');

      expect(result.products[0].name).toBe('Expensive');
      expect(result.products[1].name).toBe('Medium');
      expect(result.products[2].name).toBe('Cheap');
    });
  });

  describe('updateProduct', () => {
    it('should update an existing product', async () => {
      const created = await productService.createProduct({
        name: 'Mouse',
        price: 10
      });

      const updated = await productService.updateProduct(created.id, {
        name: 'Wireless Mouse',
        price: 15
      });

      expect(updated).not.toBeNull();
      expect(updated.id).toBe(created.id);
      expect(updated.name).toBe('Wireless Mouse');
      expect(updated.price).toBe(15);
      expect(updated.updatedAt).not.toBe(created.updatedAt);
    });

    it('should return null for non-existent product', async () => {
      const updated = await productService.updateProduct(999, { name: 'Test' });
      expect(updated).toBeNull();
    });
  });

  describe('deleteProduct', () => {
    it('should delete an existing product', async () => {
      const created = await productService.createProduct({
        name: 'Mouse',
        price: 10
      });

      const deleted = await productService.deleteProduct(created.id);

      expect(deleted).not.toBeNull();
      expect(deleted.id).toBe(created.id);

      const product = await productService.getProductById(created.id);
      expect(product).toBeNull();
    });

    it('should return null for non-existent product', async () => {
      const deleted = await productService.deleteProduct(999);
      expect(deleted).toBeNull();
    });
  });

  describe('searchProducts', () => {
    beforeEach(async () => {
      await productService.createProduct({ name: 'Mouse', price: 10, category: 'Electronics', inStock: true });
      await productService.createProduct({ name: 'Laptop', price: 999, category: 'Electronics', inStock: true });
      await productService.createProduct({ name: 'Book', price: 20, category: 'Books', inStock: false });
    });

    it('should search by name', async () => {
      const results = await productService.searchProducts({ q: 'mouse' });
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('Mouse');
    });

    it('should search by category', async () => {
      const results = await productService.searchProducts({ category: 'Electronics' });
      expect(results).toHaveLength(2);
    });

    it('should filter by min price', async () => {
      const results = await productService.searchProducts({ minPrice: '100' });
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('Laptop');
    });

    it('should filter by max price', async () => {
      const results = await productService.searchProducts({ maxPrice: '15' });
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('Mouse');
    });

    it('should filter by stock status', async () => {
      const results = await productService.searchProducts({ inStock: 'false' });
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('Book');
    });

    it('should combine multiple filters', async () => {
      const results = await productService.searchProducts({
        category: 'Electronics',
        maxPrice: '50'
      });
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('Mouse');
    });
  });

  describe('getCategories', () => {
    it('should return unique categories', async () => {
      await productService.createProduct({ name: 'Mouse', price: 10, category: 'Electronics' });
      await productService.createProduct({ name: 'Laptop', price: 999, category: 'Electronics' });
      await productService.createProduct({ name: 'Book', price: 20, category: 'Books' });

      const categories = await productService.getCategories();

      expect(categories).toHaveLength(2);
      expect(categories).toContain('Electronics');
      expect(categories).toContain('Books');
    });
  });

  describe('productExists', () => {
    it('should return true if product exists', async () => {
      await productService.createProduct({ name: 'Mouse', price: 10 });

      const exists = await productService.productExists('Mouse');
      expect(exists).toBe(true);
    });

    it('should return false if product does not exist', async () => {
      const exists = await productService.productExists('NonExistent');
      expect(exists).toBe(false);
    });

    it('should be case insensitive', async () => {
      await productService.createProduct({ name: 'Mouse', price: 10 });

      const exists = await productService.productExists('mouse');
      expect(exists).toBe(true);
    });
  });

  describe('getCount', () => {
    it('should return correct count', async () => {
      expect(await productService.getCount()).toBe(0);

      await productService.createProduct({ name: 'Product 1', price: 10 });
      expect(await productService.getCount()).toBe(1);

      await productService.createProduct({ name: 'Product 2', price: 20 });
      expect(await productService.getCount()).toBe(2);
    });
  });
});
