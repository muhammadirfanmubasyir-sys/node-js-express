# Agent Instructions for Node.js Express Project

## Project Overview
Node.js Express REST API server with Redis persistence, JWT authentication, and CORS-enabled frontend integration.

**Main entry point**: `src/server.js` (runs on `http://localhost:3000`)

## Stack & Dependencies
- **Runtime**: Node.js (>=18.0.0)
- **Framework**: Express 4.21.0
- **Database**: Redis (via ioredis)
- **Auth**: JWT (jsonwebtoken), bcryptjs
- **Testing**: Jest + Supertest
- **Frontend**: Vanilla JS with Fetch API (`public/`)

## Architecture

### Directory Structure
```
src/
  config/
    env.js          # Environment variables (dotenv)
    redis.js        # Redis client singleton
    swagger.js      # Swagger/OpenAPI config
  controllers/
    authController.js    # Register, login, profile, password
    productController.js # CRUD for products
  middleware/
    auth.js         # JWT authenticate, authorize roles
    error.js        # ApiError class, errorHandler, notFound
    logger.js       # Request logging middleware
    security.js     # Helmet, CORS, HPP, rate limiting
    validate.js     # Joi validation middleware
  routes/
    authRoutes.js      # /api/auth/*
    contactRoutes.js   # /api/contact/*
    healthRoutes.js    # /health/*
    productRoutes.js   # /api/products/*
  services/
    contactService.js  # Redis CRUD for contacts (Hash + List)
    productService.js  # Redis CRUD for products (Hash + Sorted Set)
    userService.js     # Redis CRUD for users (Hash + Set + String)
  utils/
    logger.js      # Winston logger
    seedData.js    # Seed products + users on startup
  server.js        # Express app setup, middleware, routes
tests/
  unit/            # Service-level tests (mocked Redis)
  integration/     # Full HTTP endpoint tests (real Redis)
```

### Redis Data Model
- **Products**: Hash (`product:{id}`) + Sorted Set (`products:ids`) + Counter (`products:counter`)
- **Users**: Hash (`user:{id}`) + Set (`users:ids`) + String (`user:email:{email}`) + Counter (`users:counter`)
- **Contacts**: Hash (`contact:{id}`) + List (`contacts:ids`) + Counter (`contacts:counter`)

See `REDIS.md` for detailed Redis command reference.

### Seed Data
On startup, `seedData.js` seeds if database is empty:
- 5 products (Mouse, Laptop, Monitor, Keyboard, Headphones)
- 2 users (admin@example.com/admin123, user@example.com/user123)

## Development Workflow

### Setup
```bash
npm install
# Ensure Redis is running (WSL: redis-cli ping)
node src/server.js  # Starts on http://localhost:3000
```

### Testing
```bash
npm test                    # All tests (unit + integration)
npm run test:unit           # Unit tests only
npm run test:integration    # Integration tests (--runInBand for Redis isolation)
npm run test:watch          # Watch mode
```

### Load Testing
```bash
jmeter -n -t plan/node-js-express-load-test.jmx -l logs/all-results.jtl -e -o all-report
```

## Key Conventions

- **Services pattern**: Business logic in `services/`, controllers handle HTTP, routes define paths
- **Redis persistence**: All data stored in Redis; cleared and re-seeded on each test suite run
- **JWT auth**: Tokens in `Authorization: Bearer <token>` header; roles: `admin`, `user`
- **Validation**: Joi schemas in `middleware/validate.js`; applied per-route
- **Error handling**: Custom `ApiError` class; async errors caught by `asyncHandler`
- **Testing isolation**: Integration tests use `--runInBand` and `clearAll()`/`seedDatabase()` in `beforeAll`

## Common Tasks for AI Agents

### Adding a New API Endpoint
1. Create service in `src/services/` (Redis CRUD operations)
2. Create controller in `src/controllers/`
3. Create route in `src/routes/` with validation
4. Mount in `server.js`: `app.use('/api/new', require('./routes/newRoutes'))`

### Modifying Redis Keys
1. Update service (e.g., `productService.js`) for the key pattern
2. Update `seedData.js` if seeding is affected
3. Update unit tests in `tests/unit/`

### Adding a New Redis Data Type
1. Follow existing patterns in services (Hash for entities, Set/Sorted Set for indexes)
2. Document in `REDIS.md`
3. Add unit tests

## Testing Endpoints

**Products API**:
```
GET  http://localhost:3000/api/products         # All products (paginated)
GET  http://localhost:3000/api/products/:id     # Product by ID
POST http://localhost:3000/api/products         # Create (admin only)
PUT  http://localhost:3000/api/products/:id     # Update (admin only)
DELETE http://localhost:3000/api/products/:id   # Delete (admin only)
GET  http://localhost:3000/api/products/search?q=...  # Search/filter
```

**Auth API**:
```
POST http://localhost:3000/api/auth/register    # Register user
POST http://localhost:3000/api/auth/login       # Login (returns JWT)
GET  http://localhost:3000/api/auth/me          # Current user (requires token)
PUT  http://localhost:3000/api/auth/me          # Update profile
PUT  http://localhost:3000/api/auth/password    # Change password
```

**Contact Form**:
```
POST http://localhost:3000/api/contact
Body: { "name": "John", "email": "john@example.com", "message": "..." }
```

**Health Check**:
```
GET http://localhost:3000/health        # Full health status
GET http://localhost:3000/health/ready  # Readiness
GET http://localhost:3000/health/live   # Liveness
```
