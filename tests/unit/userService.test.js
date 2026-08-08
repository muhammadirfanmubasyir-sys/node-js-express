const redis = require('../../src/config/redis');
const userService = require('../../src/services/userService');

describe('UserService', () => {
  beforeAll(async () => {
    await redis.ping();
  });

  beforeEach(async () => {
    await userService.clearAll();
  });

  afterAll(async () => {
    await redis.quit();
  });

  describe('createUser', () => {
    it('should create a new user', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        role: 'user'
      };

      const user = await userService.createUser(userData);

      expect(user).toHaveProperty('id');
      expect(user.name).toBe('John Doe');
      expect(user.email).toBe('john@example.com');
      expect(user.role).toBe('user');
      expect(user).toHaveProperty('createdAt');
      expect(user).toHaveProperty('updatedAt');
      expect(user).not.toHaveProperty('password');
    });

    it('should hash the password', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      };

      await userService.createUser(userData);

      const user = await userService.getUserByEmail('john@example.com');
      const userWithPassword = await userService.getUserById(user.id);

      expect(userWithPassword.password).not.toBe('password123');
      expect(userWithPassword.password).toMatch(/^\$2[ab]\$/);
    });

    it('should default to user role', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      };

      const user = await userService.createUser(userData);

      expect(user.role).toBe('user');
    });

    it('should increment user IDs', async () => {
      const user1 = await userService.createUser({
        name: 'User 1',
        email: 'user1@example.com',
        password: 'password123'
      });
      const user2 = await userService.createUser({
        name: 'User 2',
        email: 'user2@example.com',
        password: 'password123'
      });

      expect(user2.id).toBe(user1.id + 1);
    });
  });

  describe('getUserById', () => {
    it('should return a user by ID', async () => {
      const created = await userService.createUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      });

      const user = await userService.getUserById(created.id);

      expect(user).not.toBeNull();
      expect(user.id).toBe(created.id);
      expect(user.name).toBe('John Doe');
      expect(user.email).toBe('john@example.com');
    });

    it('should return null for non-existent user', async () => {
      const user = await userService.getUserById(999);
      expect(user).toBeNull();
    });
  });

  describe('getUserByEmail', () => {
    it('should return a user by email', async () => {
      await userService.createUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      });

      const user = await userService.getUserByEmail('john@example.com');

      expect(user).not.toBeNull();
      expect(user.name).toBe('John Doe');
      expect(user.email).toBe('john@example.com');
    });

    it('should return null for non-existent email', async () => {
      const user = await userService.getUserByEmail('nonexistent@example.com');
      expect(user).toBeNull();
    });
  });

  describe('updateUser', () => {
    it('should update an existing user', async () => {
      const created = await userService.createUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      });

      const updated = await userService.updateUser(created.id, {
        name: 'Jane Doe',
        email: 'jane@example.com'
      });

      expect(updated).not.toBeNull();
      expect(updated.id).toBe(created.id);
      expect(updated.name).toBe('Jane Doe');
      expect(updated.email).toBe('jane@example.com');
      expect(updated.updatedAt).not.toBe(created.updatedAt);
    });

    it('should update email index', async () => {
      const created = await userService.createUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      });

      await userService.updateUser(created.id, {
        email: 'jane@example.com'
      });

      const oldEmailUser = await userService.getUserByEmail('john@example.com');
      const newEmailUser = await userService.getUserByEmail('jane@example.com');

      expect(oldEmailUser).toBeNull();
      expect(newEmailUser).not.toBeNull();
      expect(newEmailUser.id).toBe(created.id);
    });

    it('should hash password when updating', async () => {
      const created = await userService.createUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      });

      await userService.updateUser(created.id, {
        password: 'newpassword456'
      });

      const user = await userService.getUserById(created.id);
      expect(user.password).not.toBe('newpassword456');
      expect(user.password).toMatch(/^\$2[ab]\$/);
    });

    it('should return null for non-existent user', async () => {
      const updated = await userService.updateUser(999, { name: 'Test' });
      expect(updated).toBeNull();
    });
  });

  describe('deleteUser', () => {
    it('should delete an existing user', async () => {
      const created = await userService.createUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      });

      const deleted = await userService.deleteUser(created.id);

      expect(deleted).not.toBeNull();
      expect(deleted.id).toBe(created.id);

      const user = await userService.getUserById(created.id);
      expect(user).toBeNull();
    });

    it('should remove email index', async () => {
      const created = await userService.createUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      });

      await userService.deleteUser(created.id);

      const user = await userService.getUserByEmail('john@example.com');
      expect(user).toBeNull();
    });

    it('should return null for non-existent user', async () => {
      const deleted = await userService.deleteUser(999);
      expect(deleted).toBeNull();
    });
  });

  describe('verifyPassword', () => {
    it('should return true for correct password', async () => {
      const user = await userService.createUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      });

      const userWithPassword = await userService.getUserById(user.id);
      const isValid = await userService.verifyPassword('password123', userWithPassword.password);

      expect(isValid).toBe(true);
    });

    it('should return false for incorrect password', async () => {
      const user = await userService.createUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      });

      const userWithPassword = await userService.getUserById(user.id);
      const isValid = await userService.verifyPassword('wrongpassword', userWithPassword.password);

      expect(isValid).toBe(false);
    });
  });

  describe('emailExists', () => {
    it('should return true if email exists', async () => {
      await userService.createUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      });

      const exists = await userService.emailExists('john@example.com');
      expect(exists).toBe(true);
    });

    it('should return false if email does not exist', async () => {
      const exists = await userService.emailExists('nonexistent@example.com');
      expect(exists).toBe(false);
    });
  });

  describe('getCount', () => {
    it('should return correct count', async () => {
      expect(await userService.getCount()).toBe(0);

      await userService.createUser({
        name: 'User 1',
        email: 'user1@example.com',
        password: 'password123'
      });
      expect(await userService.getCount()).toBe(1);

      await userService.createUser({
        name: 'User 2',
        email: 'user2@example.com',
        password: 'password123'
      });
      expect(await userService.getCount()).toBe(2);
    });
  });

  describe('getAllUsers', () => {
    it('should return all users without passwords', async () => {
      await userService.createUser({
        name: 'User 1',
        email: 'user1@example.com',
        password: 'password123'
      });
      await userService.createUser({
        name: 'User 2',
        email: 'user2@example.com',
        password: 'password456'
      });

      const users = await userService.getAllUsers();

      expect(users).toHaveLength(2);
      users.forEach(user => {
        expect(user).not.toHaveProperty('password');
      });
    });
  });
});
