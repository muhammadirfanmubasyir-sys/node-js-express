const Joi = require('joi');
const { ApiError } = require('./error');

// Validation middleware factory
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const details = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      return next(new ApiError(400, 'Validation error', details));
    }

    req[property] = value;
    next();
  };
};

// Validation schemas
const schemas = {
  // Product schemas
  product: {
    create: Joi.object({
      name: Joi.string().min(2).max(100).required(),
      price: Joi.number().positive().precision(2).required(),
      description: Joi.string().max(500).optional(),
      category: Joi.string().max(50).optional(),
      inStock: Joi.boolean().optional()
    }),
    update: Joi.object({
      name: Joi.string().min(2).max(100).optional(),
      price: Joi.number().positive().precision(2).optional(),
      description: Joi.string().max(500).optional(),
      category: Joi.string().max(50).optional(),
      inStock: Joi.boolean().optional()
    })
  },

  // User schemas
  user: {
    register: Joi.object({
      name: Joi.string().min(2).max(50).required(),
      email: Joi.string().email().required(),
      password: Joi.string().min(8).max(128).required(),
      confirmPassword: Joi.string().valid(Joi.ref('password')).required()
    }),
    login: Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().required()
    })
  },

  // Contact form schema
  contact: Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    message: Joi.string().min(10).max(1000).required()
  }),

  // Query parameters
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sort: Joi.string().valid('asc', 'desc').default('asc'),
    sortBy: Joi.string().valid('name', 'price', 'createdAt').default('createdAt')
  })
};

module.exports = {
  validate,
  schemas
};
