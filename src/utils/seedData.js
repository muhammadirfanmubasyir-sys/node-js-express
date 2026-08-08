const productService = require('../services/productService');
const userService = require('../services/userService');
const { logger } = require('./logger');

const seedProducts = [
  {
    name: 'Mouse',
    price: 10,
    description: 'Wireless mouse',
    category: 'Electronics',
    inStock: true
  },
  {
    name: 'Laptop',
    price: 20,
    description: 'Gaming laptop',
    category: 'Electronics',
    inStock: true
  },
  {
    name: 'Monitor',
    price: 30,
    description: '4K monitor',
    category: 'Electronics',
    inStock: true
  },
  {
    name: 'Keyboard',
    price: 15,
    description: 'Mechanical keyboard',
    category: 'Electronics',
    inStock: false
  },
  {
    name: 'Headphones',
    price: 25,
    description: 'Noise cancelling headphones',
    category: 'Electronics',
    inStock: true
  }
];

const seedUsers = [
  {
    name: 'Admin',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin'
  },
  {
    name: 'User',
    email: 'user@example.com',
    password: 'user123',
    role: 'user'
  }
];

const seedDatabase = async () => {
  try {
    logger.info('Starting database seed...');

    const productCount = await productService.getCount();
    if (productCount === 0) {
      logger.info('Seeding products...');
      for (const product of seedProducts) {
        await productService.createProduct(product);
      }
      logger.info(`Seeded ${seedProducts.length} products`);
    } else {
      logger.info(`Products already exist (${productCount} found), skipping seed`);
    }

    const userCount = await userService.getCount();
    if (userCount === 0) {
      logger.info('Seeding users...');
      for (const user of seedUsers) {
        await userService.createUser(user);
      }
      logger.info(`Seeded ${seedUsers.length} users`);
    } else {
      logger.info(`Users already exist (${userCount} found), skipping seed`);
    }

    logger.info('Database seed completed successfully');
    return true;
  } catch (error) {
    logger.error('Database seed failed:', error);
    throw error;
  }
};

module.exports = {
  seedDatabase,
  seedProducts,
  seedUsers
};
