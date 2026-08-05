const { ApiError, asyncHandler } = require('../middleware/error');
const Product = require('../models/Product');
const { logger } = require('../utils/logger');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, sort = 'asc', sortBy = 'createdAt' } = req.query;
  logger.info(`Getting products - page: ${page}, limit: ${limit}, sort: ${sort}, sortBy: ${sortBy}`);

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const sortDir = sort === 'desc' ? -1 : 1;
  const sortObj = { [sortBy]: sortDir };

  const [products, total] = await Promise.all([
    Product.find().sort(sortObj).skip(skip).limit(limitNum),
    Product.countDocuments()
  ]);

  res.json({
    success: true,
    count: products.length,
    total,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum)
    },
    data: products
  });
});

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  logger.info(`Getting product by ID: ${id}`);
  const product = await Product.findById(id);

  if (!product) {
    logger.error(`Product not found: ${id}`);
    throw new ApiError(404, `Product not found`);
  }

  res.json({
    success: true,
    data: product
  });
});

// @desc    Create new product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  const { name, price, description, category, inStock } = req.body;
  logger.info(`Creating product: ${name}`);

  const existingProduct = await Product.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
  if (existingProduct) {
    logger.error(`Product already exists: ${name}`);
    throw new ApiError(400, 'Product with this name already exists');
  }

  const product = await Product.create({
    name,
    price,
    description: description || '',
    category: category || 'General',
    inStock: inStock !== undefined ? inStock : true
  });

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product
  });
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  logger.info(`Updating product: ${id}`);
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!product) {
    logger.error(`Product not found for update: ${id}`);
    throw new ApiError(404, `Product not found`);
  }

  res.json({
    success: true,
    message: 'Product updated successfully',
    data: product
  });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  logger.info(`Deleting product: ${id}`);
  const product = await Product.findByIdAndDelete(id);

  if (!product) {
    logger.error(`Product not found for deletion: ${id}`);
    throw new ApiError(404, `Product not found`);
  }

  res.json({
    success: true,
    message: 'Product deleted successfully',
    data: product
  });
});

// @desc    Search products
// @route   GET /api/products/search
// @access  Public
const searchProducts = asyncHandler(async (req, res) => {
  const { q, category, minPrice, maxPrice, inStock } = req.query;
  logger.info(`Searching products - q: ${q}, category: ${category}, minPrice: ${minPrice}, maxPrice: ${maxPrice}, inStock: ${inStock}`);

  const filter = {};

  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } }
    ];
  }

  if (category) {
    filter.category = { $regex: new RegExp(`^${category}$`, 'i') };
  }

  if (minPrice) {
    filter.price = { ...filter.price, $gte: parseFloat(minPrice) };
  }

  if (maxPrice) {
    filter.price = { ...filter.price, $lte: parseFloat(maxPrice) };
  }

  if (inStock !== undefined) {
    filter.inStock = inStock === 'true';
  }

  const products = await Product.find(filter);

  res.json({
    success: true,
    count: products.length,
    data: products
  });
});

// @desc    Get product categories
// @route   GET /api/products/categories
// @access  Public
const getCategories = asyncHandler(async (req, res) => {
  logger.info('Getting product categories');
  const categories = await Product.distinct('category');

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
