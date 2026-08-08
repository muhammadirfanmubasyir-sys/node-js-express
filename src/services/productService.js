const redis = require('../config/redis');

const PRODUCT_PREFIX = 'product:';
const PRODUCTS_IDS_KEY = 'products:ids';
const PRODUCTS_COUNTER_KEY = 'products:counter';

const productService = {
  async getAllProducts(page = 1, limit = 10, sort = 'asc', sortBy = 'id') {
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;

    const productIds = await redis.zrange(PRODUCTS_IDS_KEY, 0, -1);

    const products = [];
    for (const id of productIds) {
      const product = await redis.hgetall(`${PRODUCT_PREFIX}${id}`);
      if (product && product.id) {
        product.id = parseInt(product.id, 10);
        product.price = parseFloat(product.price);
        product.inStock = product.inStock === 'true';
        products.push(product);
      }
    }

    products.sort((a, b) => {
      if (sort === 'asc') {
        return a[sortBy] > b[sortBy] ? 1 : -1;
      }
      return a[sortBy] < b[sortBy] ? 1 : -1;
    });

    const paginatedProducts = products.slice(startIndex, endIndex);

    return {
      products: paginatedProducts,
      total: products.length,
      page,
      limit,
      totalPages: Math.ceil(products.length / limit)
    };
  },

  async getProductById(id) {
    const product = await redis.hgetall(`${PRODUCT_PREFIX}${id}`);
    if (!product || !product.id) {
      return null;
    }
    product.id = parseInt(product.id, 10);
    product.price = parseFloat(product.price);
    product.inStock = product.inStock === 'true';
    return product;
  },

  async createProduct(productData) {
    const id = await redis.incr(PRODUCTS_COUNTER_KEY);

    const product = {
      id,
      name: productData.name,
      price: productData.price,
      description: productData.description || '',
      category: productData.category || 'General',
      inStock: productData.inStock !== undefined ? productData.inStock.toString() : 'true',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await redis.hmset(`${PRODUCT_PREFIX}${id}`, product);
    await redis.zadd(PRODUCTS_IDS_KEY, id, id.toString());

    product.price = parseFloat(product.price);
    product.inStock = product.inStock === 'true';
    return product;
  },

  async updateProduct(id, productData) {
    const existingProduct = await redis.hgetall(`${PRODUCT_PREFIX}${id}`);
    if (!existingProduct || !existingProduct.id) {
      return null;
    }

    const updatedProduct = {
      ...existingProduct,
      ...productData,
      id,
      updatedAt: new Date().toISOString()
    };

    if (updatedProduct.inStock !== undefined) {
      updatedProduct.inStock = updatedProduct.inStock.toString();
    }

    await redis.hmset(`${PRODUCT_PREFIX}${id}`, updatedProduct);

    updatedProduct.id = parseInt(updatedProduct.id, 10);
    updatedProduct.price = parseFloat(updatedProduct.price);
    updatedProduct.inStock = updatedProduct.inStock === 'true';
    return updatedProduct;
  },

  async deleteProduct(id) {
    const existingProduct = await redis.hgetall(`${PRODUCT_PREFIX}${id}`);
    if (!existingProduct || !existingProduct.id) {
      return null;
    }

    await redis.del(`${PRODUCT_PREFIX}${id}`);
    await redis.zrem(PRODUCTS_IDS_KEY, id.toString());

    existingProduct.id = parseInt(existingProduct.id, 10);
    existingProduct.price = parseFloat(existingProduct.price);
    existingProduct.inStock = existingProduct.inStock === 'true';
    return existingProduct;
  },

  async searchProducts({ q, category, minPrice, maxPrice, inStock }) {
    const productIds = await redis.zrange(PRODUCTS_IDS_KEY, 0, -1);
    let products = [];

    for (const id of productIds) {
      const product = await redis.hgetall(`${PRODUCT_PREFIX}${id}`);
      if (product && product.id) {
        product.id = parseInt(product.id, 10);
        product.price = parseFloat(product.price);
        product.inStock = product.inStock === 'true';
        products.push(product);
      }
    }

    if (q) {
      const searchTerm = q.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm)
      );
    }

    if (category) {
      products = products.filter(p =>
        p.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (minPrice) {
      products = products.filter(p => p.price >= parseFloat(minPrice));
    }

    if (maxPrice) {
      products = products.filter(p => p.price <= parseFloat(maxPrice));
    }

    if (inStock !== undefined) {
      const inStockBool = inStock === 'true';
      products = products.filter(p => p.inStock === inStockBool);
    }

    return products;
  },

  async getCategories() {
    const productIds = await redis.zrange(PRODUCTS_IDS_KEY, 0, -1);
    const categories = new Set();

    for (const id of productIds) {
      const product = await redis.hgetall(`${PRODUCT_PREFIX}${id}`);
      if (product && product.category) {
        categories.add(product.category);
      }
    }

    return [...categories];
  },

  async productExists(name) {
    const productIds = await redis.zrange(PRODUCTS_IDS_KEY, 0, -1);

    for (const id of productIds) {
      const product = await redis.hgetall(`${PRODUCT_PREFIX}${id}`);
      if (product && product.name && product.name.toLowerCase() === name.toLowerCase()) {
        return true;
      }
    }

    return false;
  },

  async getCount() {
    return await redis.zcard(PRODUCTS_IDS_KEY);
  },

  async clearAll() {
    const productIds = await redis.zrange(PRODUCTS_IDS_KEY, 0, -1);
    for (const id of productIds) {
      await redis.del(`${PRODUCT_PREFIX}${id}`);
    }
    await redis.del(PRODUCTS_IDS_KEY);
    await redis.del(PRODUCTS_COUNTER_KEY);
  }
};

module.exports = productService;
