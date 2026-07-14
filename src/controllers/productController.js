const { ApiError, asyncHandler } = require('../middleware/error');

// Mock product database (in production, this would be a real database)
let products = [
  { id: 1, name: 'Mouse', price: 10, description: 'Wireless mouse', category: 'Electronics', inStock: true },
  { id: 2, name: 'Laptop', price: 20, description: 'Gaming laptop', category: 'Electronics', inStock: true },
  { id: 3, name: 'Monitor', price: 30, description: '4K monitor', category: 'Electronics', inStock: true },
  { id: 4, name: 'Keyboard', price: 15, description: 'Mechanical keyboard', category: 'Electronics', inStock: false },
  { id: 5, name: 'Headphones', price: 25, description: 'Noise cancelling headphones', category: 'Electronics', inStock: true }
];

// Generate unique ID
const generateId = () => {
  return Math.max(...products.map(p => p.id), 0) + 1;
};

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, sort = 'asc', sortBy = 'id' } = req.query;

  // Sort products
  const sortedProducts = [...products].sort((a, b) => {
    if (sort === 'asc') {
      return a[sortBy] > b[sortBy] ? 1 : -1;
    }
    return a[sortBy] < b[sortBy] ? 1 : -1;
  });

  // Pagination
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const paginatedProducts = sortedProducts.slice(startIndex, endIndex);

  // Response with pagination info
  const response = {
    success: true,
    count: paginatedProducts.length,
    total: products.length,
    pagination: {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      totalPages: Math.ceil(products.length / limit)
    },
    data: paginatedProducts
  };

  res.json(response);
});

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  
  if (isNaN(id)) {
    throw new ApiError(400, 'Invalid product ID');
  }

  const product = products.find(p => p.id === id);
  
  if (!product) {
    throw new ApiError(404, `Product with ID ${id} not found`);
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

  // Check if product already exists
  const existingProduct = products.find(p => p.name.toLowerCase() === name.toLowerCase());
  if (existingProduct) {
    throw new ApiError(400, 'Product with this name already exists');
  }

  // Create new product
  const newProduct = {
    id: generateId(),
    name,
    price,
    description: description || '',
    category: category || 'General',
    inStock: inStock !== undefined ? inStock : true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  products.push(newProduct);

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: newProduct
  });
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  
  if (isNaN(id)) {
    throw new ApiError(400, 'Invalid product ID');
  }

  const productIndex = products.findIndex(p => p.id === id);
  
  if (productIndex === -1) {
    throw new ApiError(404, `Product with ID ${id} not found`);
  }

  // Update product
  const updatedProduct = {
    ...products[productIndex],
    ...req.body,
    id, // Ensure ID doesn't change
    updatedAt: new Date().toISOString()
  };

  products[productIndex] = updatedProduct;

  res.json({
    success: true,
    message: 'Product updated successfully',
    data: updatedProduct
  });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  
  if (isNaN(id)) {
    throw new ApiError(400, 'Invalid product ID');
  }

  const productIndex = products.findIndex(p => p.id === id);
  
  if (productIndex === -1) {
    throw new ApiError(404, `Product with ID ${id} not found`);
  }

  // Remove product
  const deletedProduct = products.splice(productIndex, 1)[0];

  res.json({
    success: true,
    message: 'Product deleted successfully',
    data: deletedProduct
  });
});

// @desc    Search products
// @route   GET /api/products/search
// @access  Public
const searchProducts = asyncHandler(async (req, res) => {
  const { q, category, minPrice, maxPrice, inStock } = req.query;

  let filteredProducts = [...products];

  // Search by name or description
  if (q) {
    const searchTerm = q.toLowerCase();
    filteredProducts = filteredProducts.filter(p => 
      p.name.toLowerCase().includes(searchTerm) ||
      p.description.toLowerCase().includes(searchTerm)
    );
  }

  // Filter by category
  if (category) {
    filteredProducts = filteredProducts.filter(p => 
      p.category.toLowerCase() === category.toLowerCase()
    );
  }

  // Filter by price range
  if (minPrice) {
    filteredProducts = filteredProducts.filter(p => p.price >= parseFloat(minPrice));
  }
  if (maxPrice) {
    filteredProducts = filteredProducts.filter(p => p.price <= parseFloat(maxPrice));
  }

  // Filter by stock status
  if (inStock !== undefined) {
    const inStockBool = inStock === 'true';
    filteredProducts = filteredProducts.filter(p => p.inStock === inStockBool);
  }

  res.json({
    success: true,
    count: filteredProducts.length,
    data: filteredProducts
  });
});

// @desc    Get product categories
// @route   GET /api/products/categories
// @access  Public
const getCategories = asyncHandler(async (req, res) => {
  const categories = [...new Set(products.map(p => p.category))];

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
