const { ApiError, asyncHandler } = require('../middleware/error');
const productService = require('../services/productService');
const { logger } = require('../utils/logger');

const getProducts = asyncHandler(async (req, res) => {
  logger.info('GetProducts: Fetching all products', { query: req.query });
  const { page = 1, limit = 10, sort = 'asc', sortBy = 'id' } = req.query;

  const result = await productService.getAllProducts(
    parseInt(page, 10),
    parseInt(limit, 10),
    sort,
    sortBy
  );

  logger.info('GetProducts: Products fetched successfully', { count: result.products.length, total: result.total });
  res.json({
    success: true,
    count: result.products.length,
    total: result.total,
    pagination: {
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages
    },
    data: result.products
  });
});

const getProductById = asyncHandler(async (req, res) => {
  logger.info('GetProductById: Fetching product', { id: req.params.id });
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    logger.error('GetProductById: Invalid product ID', { id: req.params.id });
    throw new ApiError(400, 'Invalid product ID');
  }

  const product = await productService.getProductById(id);

  if (!product) {
    logger.error('GetProductById: Product not found', { id });
    throw new ApiError(404, `Product with ID ${id} not found`);
  }

  logger.info('GetProductById: Product fetched successfully', { id });
  res.json({
    success: true,
    data: product
  });
});

const createProduct = asyncHandler(async (req, res) => {
  logger.info('CreateProduct: Creating new product', { name: req.body.name });
  const { name, price, description, category, inStock } = req.body;

  const exists = await productService.productExists(name);
  if (exists) {
    logger.error('CreateProduct: Product already exists', { name });
    throw new ApiError(400, 'Product with this name already exists');
  }

  const newProduct = await productService.createProduct({
    name,
    price,
    description,
    category,
    inStock
  });

  logger.info('CreateProduct: Product created successfully', { id: newProduct.id, name });
  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: newProduct
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  logger.info('UpdateProduct: Updating product', { id: req.params.id });
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    logger.error('UpdateProduct: Invalid product ID', { id: req.params.id });
    throw new ApiError(400, 'Invalid product ID');
  }

  const updatedProduct = await productService.updateProduct(id, req.body);

  if (!updatedProduct) {
    logger.error('UpdateProduct: Product not found', { id });
    throw new ApiError(404, `Product with ID ${id} not found`);
  }

  logger.info('UpdateProduct: Product updated successfully', { id });
  res.json({
    success: true,
    message: 'Product updated successfully',
    data: updatedProduct
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  logger.info('DeleteProduct: Deleting product', { id: req.params.id });
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    logger.error('DeleteProduct: Invalid product ID', { id: req.params.id });
    throw new ApiError(400, 'Invalid product ID');
  }

  const deletedProduct = await productService.deleteProduct(id);

  if (!deletedProduct) {
    logger.error('DeleteProduct: Product not found', { id });
    throw new ApiError(404, `Product with ID ${id} not found`);
  }

  logger.info('DeleteProduct: Product deleted successfully', { id });
  res.json({
    success: true,
    message: 'Product deleted successfully',
    data: deletedProduct
  });
});

const searchProducts = asyncHandler(async (req, res) => {
  logger.info('SearchProducts: Searching products', { query: req.query });
  const { q, category, minPrice, maxPrice, inStock } = req.query;

  const filteredProducts = await productService.searchProducts({
    q,
    category,
    minPrice,
    maxPrice,
    inStock
  });

  logger.info('SearchProducts: Products found', { count: filteredProducts.length });
  res.json({
    success: true,
    count: filteredProducts.length,
    data: filteredProducts
  });
});

const getCategories = asyncHandler(async (req, res) => {
  logger.info('GetCategories: Fetching categories');
  const categories = await productService.getCategories();

  logger.info('GetCategories: Categories fetched successfully', { count: categories.length });
  res.json({
    success: true,
    count: categories.length,
    data: categories
  });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
  getCategories
};
