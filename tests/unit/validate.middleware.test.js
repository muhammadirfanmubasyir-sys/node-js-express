const { validate, schemas } = require('../../src/middleware/validate');

describe('Validate Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = { body: {}, query: {}, params: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    next = jest.fn();
  });

  describe('validate middleware factory', () => {
    it('should call next() if validation passes', () => {
      const schema = { validate: jest.fn().mockReturnValue({ error: null, value: { name: 'test' } }) };
      const middleware = validate(schema);

      middleware(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });

    it('should replace req.body with validated value', () => {
      const validatedValue = { name: 'test', stripped: true };
      const schema = { validate: jest.fn().mockReturnValue({ error: null, value: validatedValue }) };
      const middleware = validate(schema);

      middleware(req, res, next);

      expect(req.body).toEqual(validatedValue);
    });

    it('should validate query params when property is "query"', () => {
      req.query = { page: 1 };
      const schema = { validate: jest.fn().mockReturnValue({ error: null, value: { page: 1 } }) };
      const middleware = validate(schema, 'query');

      middleware(req, res, next);

      expect(schema.validate).toHaveBeenCalledWith(req.query, expect.any(Object));
    });

    it('should call next with ApiError on validation failure', () => {
      const validationError = {
        details: [
          { path: ['name'], message: 'Name is required' },
          { path: ['email'], message: 'Email is invalid' }
        ]
      };
      const schema = { validate: jest.fn().mockReturnValue({ error: validationError, value: null }) };
      const middleware = validate(schema);

      middleware(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.objectContaining({
        statusCode: 400,
        message: 'Validation error'
      }));
    });

    it('should format validation error details correctly', () => {
      const validationError = {
        details: [
          { path: ['address', 'city'], message: 'City is required' }
        ]
      };
      const schema = { validate: jest.fn().mockReturnValue({ error: validationError, value: null }) };
      const middleware = validate(schema);

      middleware(req, res, next);

      const error = next.mock.calls[0][0];
      expect(error.details).toEqual([
        { field: 'address.city', message: 'City is required' }
      ]);
    });
  });

  describe('schemas', () => {
    describe('product.create', () => {
      it('should accept valid product data', () => {
        const { error } = schemas.product.create.validate({
          name: 'Test Product',
          price: 29.99
        });
        expect(error).toBeUndefined();
      });

      it('should accept product with all fields', () => {
        const { error } = schemas.product.create.validate({
          name: 'Test Product',
          price: 29.99,
          description: 'A test product',
          category: 'Electronics',
          inStock: true
        });
        expect(error).toBeUndefined();
      });

      it('should reject product without name', () => {
        const { error } = schemas.product.create.validate({ price: 29.99 });
        expect(error).toBeDefined();
      });

      it('should reject product without price', () => {
        const { error } = schemas.product.create.validate({ name: 'Test' });
        expect(error).toBeDefined();
      });

      it('should reject product with short name', () => {
        const { error } = schemas.product.create.validate({ name: 'A', price: 10 });
        expect(error).toBeDefined();
      });

      it('should reject product with negative price', () => {
        const { error } = schemas.product.create.validate({ name: 'Test', price: -10 });
        expect(error).toBeDefined();
      });
    });

    describe('product.update', () => {
      it('should accept partial update', () => {
        const { error } = schemas.product.update.validate({ name: 'Updated' });
        expect(error).toBeUndefined();
      });

      it('should accept empty update', () => {
        const { error } = schemas.product.update.validate({});
        expect(error).toBeUndefined();
      });
    });

    describe('user.register', () => {
      it('should accept valid registration data', () => {
        const { error } = schemas.user.register.validate({
          name: 'John Doe',
          email: 'john@example.com',
          password: 'password123',
          confirmPassword: 'password123'
        });
        expect(error).toBeUndefined();
      });

      it('should reject when passwords do not match', () => {
        const { error } = schemas.user.register.validate({
          name: 'John Doe',
          email: 'john@example.com',
          password: 'password123',
          confirmPassword: 'password456'
        });
        expect(error).toBeDefined();
      });

      it('should reject invalid email', () => {
        const { error } = schemas.user.register.validate({
          name: 'John Doe',
          email: 'invalid-email',
          password: 'password123',
          confirmPassword: 'password123'
        });
        expect(error).toBeDefined();
      });

      it('should reject short password', () => {
        const { error } = schemas.user.register.validate({
          name: 'John Doe',
          email: 'john@example.com',
          password: 'short',
          confirmPassword: 'short'
        });
        expect(error).toBeDefined();
      });
    });

    describe('user.login', () => {
      it('should accept valid login data', () => {
        const { error } = schemas.user.login.validate({
          email: 'john@example.com',
          password: 'password123'
        });
        expect(error).toBeUndefined();
      });

      it('should reject invalid email', () => {
        const { error } = schemas.user.login.validate({
          email: 'not-an-email',
          password: 'password123'
        });
        expect(error).toBeDefined();
      });

      it('should reject missing password', () => {
        const { error } = schemas.user.login.validate({
          email: 'john@example.com'
        });
        expect(error).toBeDefined();
      });
    });

    describe('contact', () => {
      it('should accept valid contact data', () => {
        const { error } = schemas.contact.validate({
          name: 'John Doe',
          email: 'john@example.com',
          message: 'Hello, this is a test message.'
        });
        expect(error).toBeUndefined();
      });

      it('should reject short message', () => {
        const { error } = schemas.contact.validate({
          name: 'John Doe',
          email: 'john@example.com',
          message: 'Hi'
        });
        expect(error).toBeDefined();
      });

      it('should reject missing fields', () => {
        const { error } = schemas.contact.validate({
          name: 'John Doe'
        });
        expect(error).toBeDefined();
      });
    });

    describe('pagination', () => {
      it('should accept valid pagination params', () => {
        const { error, value } = schemas.pagination.validate({
          page: 1,
          limit: 10,
          sort: 'asc',
          sortBy: 'name'
        });
        expect(error).toBeUndefined();
        expect(value.page).toBe(1);
      });

      it('should apply defaults', () => {
        const { value } = schemas.pagination.validate({});
        expect(value.page).toBe(1);
        expect(value.limit).toBe(10);
        expect(value.sort).toBe('asc');
      });

      it('should reject invalid sort order', () => {
        const { error } = schemas.pagination.validate({ sort: 'random' });
        expect(error).toBeDefined();
      });

      it('should reject invalid sortBy', () => {
        const { error } = schemas.pagination.validate({ sortBy: 'invalid' });
        expect(error).toBeDefined();
      });

      it('should reject page < 1', () => {
        const { error } = schemas.pagination.validate({ page: 0 });
        expect(error).toBeDefined();
      });

      it('should reject limit > 100', () => {
        const { error } = schemas.pagination.validate({ limit: 200 });
        expect(error).toBeDefined();
      });
    });
  });
});
