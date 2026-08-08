const redis = require('../config/redis');
const bcrypt = require('bcryptjs');

const USER_PREFIX = 'user:';
const USER_EMAIL_PREFIX = 'user:email:';
const USERS_COUNTER_KEY = 'users:counter';

const userService = {
  async getAllUsers() {
    const userIds = await redis.smembers('users:ids');
    const users = [];

    for (const id of userIds) {
      const user = await redis.hgetall(`${USER_PREFIX}${id}`);
      if (user && user.id) {
        user.id = parseInt(user.id, 10);
        delete user.password;
        users.push(user);
      }
    }

    return users;
  },

  async getUserById(id) {
    const user = await redis.hgetall(`${USER_PREFIX}${id}`);
    if (!user || !user.id) {
      return null;
    }
    user.id = parseInt(user.id, 10);
    return user;
  },

  async getUserByEmail(email) {
    const userId = await redis.get(`${USER_EMAIL_PREFIX}${email}`);
    if (!userId) {
      return null;
    }
    return await this.getUserById(parseInt(userId, 10));
  },

  async createUser(userData) {
    const id = await redis.incr(USERS_COUNTER_KEY);

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);

    const user = {
      id,
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      role: userData.role || 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await redis.hmset(`${USER_PREFIX}${id}`, user);
    await redis.set(`${USER_EMAIL_PREFIX}${user.email}`, id.toString());
    await redis.sadd('users:ids', id.toString());

    const userResponse = { ...user };
    delete userResponse.password;
    return userResponse;
  },

  async updateUser(id, userData) {
    const existingUser = await redis.hgetall(`${USER_PREFIX}${id}`);
    if (!existingUser || !existingUser.id) {
      return null;
    }

    const updatedUser = {
      ...existingUser,
      ...userData,
      id,
      updatedAt: new Date().toISOString()
    };

    if (updatedUser.password) {
      const salt = await bcrypt.genSalt(10);
      updatedUser.password = await bcrypt.hash(updatedUser.password, salt);
    }

    if (userData.email && userData.email !== existingUser.email) {
      await redis.del(`${USER_EMAIL_PREFIX}${existingUser.email}`);
      await redis.set(`${USER_EMAIL_PREFIX}${userData.email}`, id.toString());
    }

    await redis.hmset(`${USER_PREFIX}${id}`, updatedUser);

    const userResponse = { ...updatedUser };
    delete userResponse.password;
    return userResponse;
  },

  async deleteUser(id) {
    const existingUser = await redis.hgetall(`${USER_PREFIX}${id}`);
    if (!existingUser || !existingUser.id) {
      return null;
    }

    await redis.del(`${USER_PREFIX}${id}`);
    await redis.del(`${USER_EMAIL_PREFIX}${existingUser.email}`);
    await redis.srem('users:ids', id.toString());

    const userResponse = { ...existingUser };
    userResponse.id = parseInt(userResponse.id, 10);
    delete userResponse.password;
    return userResponse;
  },

  async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  },

  async emailExists(email) {
    const userId = await redis.get(`${USER_EMAIL_PREFIX}${email}`);
    return userId !== null;
  },

  async getCount() {
    return await redis.scard('users:ids');
  },

  async clearAll() {
    const userIds = await redis.smembers('users:ids');
    for (const id of userIds) {
      const user = await redis.hgetall(`${USER_PREFIX}${id}`);
      if (user && user.email) {
        await redis.del(`${USER_EMAIL_PREFIX}${user.email}`);
      }
      await redis.del(`${USER_PREFIX}${id}`);
    }
    await redis.del('users:ids');
    await redis.del(USERS_COUNTER_KEY);
  }
};

module.exports = userService;
