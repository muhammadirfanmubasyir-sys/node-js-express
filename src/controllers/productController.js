const { ApiError, asyncHandler } = require('../middleware/error');
const productService = require('../services/productService');

const getProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, sort = 'asc', sortBy = 'id' } = req.query;

  const result = await productService.getAllProducts(
    parseInt(page, 10),
    parseInt(limit, 10),
    sort,
    sortBy
  );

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
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    throw new ApiError(400, 'Invalid product ID');
  }

  const product = await productService.getProductById(id);

  if (!product) {
    throw new ApiError(404, `Product with ID ${id} not found`);
  }

  res.json({
    success: true,
    data: product
  });
});

const createProduct = asyncHandler(async (req, res) => {
  const { name, price, description, category, inStock } = req.body;

  const exists = await productService.productExists(name);
  if (exists) {
    throw new ApiError(400, 'Product with this name already exists');
  }

  const newProduct = await productService.createProduct({
    name,
    price,
    description,
    category,
    inStock
  });

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: newProduct
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    throw new ApiError(400, 'Invalid product ID');
  }

  const updatedProduct = await productService.updateProduct(id, req.body);

  if (!updatedProduct) {
    throw new ApiError(404, `Product with ID ${id} not found`);
  }

  res.json({
    success: true,
    message: 'Product updated successfully',
    data: updatedProduct
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    throw new ApiError(400, 'Invalid product ID');
  }

  const deletedProduct = await productService.deleteProduct(id);

  if (!deletedProduct) {
    throw new ApiError(404, `Product with ID ${id} not found`);
  }

  res.json({
    success: true,
    message: 'Product deleted successfully',
    data: deletedProduct
  });
});

const searchProducts = asyncHandler(async (req, res) => {
  const { q, category, minPrice, maxPrice, inStock } = req.query;

  const filteredProducts = await productService.searchProducts({
    q,
    category,
    minPrice,
    maxPrice,
    inStock
  });

  res.json({
    success: true,
    count: filteredProducts.length,
    data: filteredProducts
  });
});

const getCategories = asyncHandler(async (req, res) => {
  const categories = await productService.getCategories();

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
