const Product = require('../models/Product');
const User = require('../models/User');
const { logger } = require('./logger');

const seedProducts = [
  { name: 'Mouse', price: 10, description: 'Wireless mouse', category: 'Electronics', inStock: true },
  { name: 'Laptop', price: 20, description: 'Gaming laptop', category: 'Electronics', inStock: true },
  { name: 'Monitor', price: 30, description: '4K monitor', category: 'Electronics', inStock: true },
  { name: 'Keyboard', price: 15, description: 'Mechanical keyboard', category: 'Electronics', inStock: false },
  { name: 'Headphones', price: 25, description: 'Noise cancelling headphones', category: 'Electronics', inStock: true }
];

const seedUsers = [
  { name: 'Admin', email: 'admin@example.com', password: 'admin123', role: 'admin' },
  { name: 'User', email: 'user@example.com', password: 'user123', role: 'user' }
];

const seed = async () => {
  try {
    const productCount = await Product.countDocuments();
    if (productCount > 0) {
      logger.info('Database already seeded, skipping');
      return;
    }

    await Product.deleteMany({});
    await User.deleteMany({});
    logger.info('Cleared existing data');

    const products = await Product.insertMany(seedProducts);
    logger.info(`Seeded ${products.length} products`);

    const users = [];
    for (const userData of seedUsers) {
      const user = await User.create(userData);
      users.push(user);
    }
    logger.info(`Seeded ${users.length} users`);

    logger.info('Seeding completed successfully');
  } catch (error) {
    logger.error(`Seeding failed: ${error.message}`);
  }
};

module.exports = { seed, seedProducts, seedUsers };
