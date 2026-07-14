# Node.js Express API - Production Ready

Production-ready REST API built with Node.js, Express, and modern best practices. This project was refactored from a simple demo into a secure, scalable, and maintainable backend application.

---

## What Was Refactored

The original project was a basic Express server with minimal structure. Here's what changed:

### Before (Original)
- Single `server.js` file with all routes
- No environment configuration
- No error handling
- No security measures
- No authentication
- No validation
- No logging
- No tests
- In-memory data only

### After (Production Ready)
- **Modular architecture** with separation of concerns
- **Environment configuration** with validation
- **Centralized error handling** with custom error classes
- **Security middleware** (Helmet, CORS, rate limiting, XSS protection)
- **JWT authentication** with role-based access control
- **Request validation** using Joi schemas
- **Structured logging** with Winston
- **API documentation** (Swagger-like)
- **Health check endpoints** for monitoring
- **Docker support** with Docker Compose
- **Testing framework** with Jest and Supertest
- **Code quality tools** (ESLint, Prettier)

---

## Features

- 🔐 **Authentication** - JWT-based authentication with role-based access control
- 🛡️ **Security** - Helmet, rate limiting, XSS protection, CORS, and more
- ✅ **Validation** - Request validation with Joi schemas
- 📝 **Logging** - Structured logging with Winston
- 🐳 **Docker** - Docker and Docker Compose support
- 🧪 **Testing** - Jest and Supertest for API testing
- 📚 **API Documentation** - Interactive Swagger UI (see [API Documentation](#-api-documentation-swagger-ui))
- 🏥 **Health Checks** - Health, readiness, and liveness endpoints

---

## Prerequisites

- Node.js >= 18.0.0
- npm or yarn
- Docker and Docker Compose (optional)

---

## Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/node-express-app.git
cd node-express-app
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment variables:
```bash
cp .env.example .env
```

4. Update the `.env` file with your configuration.

---

## Development

Start the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3333`

---

## Production

### Using Node.js

```bash
# Set environment to production
export NODE_ENV=production

# Start the server
npm start
```

### Using Docker

```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build and run with Docker
docker build -t node-express-app .
docker run -p 3333:3333 node-express-app
```

---

## API Endpoints

### Base URL
```
http://localhost:3333
```

### Authentication Headers
For protected endpoints, include:
```
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

---

### 📦 Products API

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/products` | Get all products | Public |
| GET | `/api/products/:id` | Get product by ID | Public |
| POST | `/api/products` | Create new product | Admin |
| PUT | `/api/products/:id` | Update product | Admin |
| DELETE | `/api/products/:id` | Delete product | Admin |
| GET | `/api/products/search` | Search products | Public |
| GET | `/api/products/categories` | Get categories | Public |

#### Get All Products
```http
GET /api/products?page=1&limit=10&sort=asc&sortBy=price
```

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10, max: 100)
- `sort` (string): Sort order - `asc` or `desc` (default: asc)
- `sortBy` (string): Sort field - `name`, `price`, `createdAt` (default: price)

**Response:**
```json
{
  "success": true,
  "count": 5,
  "total": 25,
  "pagination": {
    "page": 1,
    "limit": 10,
    "totalPages": 3
  },
  "data": [
    {
      "id": 1,
      "name": "Mouse",
      "price": 10,
      "description": "Wireless mouse",
      "category": "Electronics",
      "inStock": true
    }
  ]
}
```

#### Get Product by ID
```http
GET /api/products/1
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Mouse",
    "price": 10,
    "description": "Wireless mouse",
    "category": "Electronics",
    "inStock": true
  }
}
```

#### Create Product (Admin Only)
```http
POST /api/products
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "New Product",
  "price": 29.99,
  "description": "Product description",
  "category": "Electronics",
  "inStock": true
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "id": 6,
    "name": "New Product",
    "price": 29.99,
    "description": "Product description",
    "category": "Electronics",
    "inStock": true,
    "createdAt": "2026-07-13T13:00:00.000Z",
    "updatedAt": "2026-07-13T13:00:00.000Z"
  }
}
```

#### Update Product (Admin Only)
```http
PUT /api/products/1
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "Updated Product",
  "price": 19.99
}
```

**Response:**
```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": {
    "id": 1,
    "name": "Updated Product",
    "price": 19.99,
    "description": "Wireless mouse",
    "category": "Electronics",
    "inStock": true,
    "updatedAt": "2026-07-13T13:05:00.000Z"
  }
}
```

#### Delete Product (Admin Only)
```http
DELETE /api/products/1
Authorization: Bearer <admin-token>
```

**Response:**
```json
{
  "success": true,
  "message": "Product deleted successfully",
  "data": {
    "id": 1,
    "name": "Mouse",
    "price": 10
  }
}
```

#### Search Products
```http
GET /api/products/search?q=mouse&category=Electronics&minPrice=5&maxPrice=50&inStock=true
```

**Query Parameters:**
- `q` (string): Search term (matches name or description)
- `category` (string): Filter by category
- `minPrice` (number): Minimum price
- `maxPrice` (number): Maximum price
- `inStock` (boolean): Filter by stock status (`true` or `false`)

**Response:**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": 1,
      "name": "Mouse",
      "price": 10,
      "category": "Electronics",
      "inStock": true
    }
  ]
}
```

#### Get Categories
```http
GET /api/products/categories
```

**Response:**
```json
{
  "success": true,
  "count": 3,
  "data": ["Electronics", "Clothing", "Books"]
}
```

---

### 🔐 Authentication API

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/register-admin` | Register new admin | Admin |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/me` | Get current user profile | Private |
| PUT | `/api/auth/me` | Update profile | Private |
| PUT | `/api/auth/password` | Change password | Private |

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "confirmPassword": "securePassword123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 3,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "Admin",
      "email": "admin@example.com",
      "role": "admin"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Demo Users:**
| Email | Password | Role |
|-------|----------|------|
| admin@example.com | admin123 | admin |
| user@example.com | user123 | user |

#### Register Admin (Admin Only)
```http
POST http://localhost:3333/api/auth/register-admin
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "New Admin",
  "email": "newadmin@example.com",
  "password": "admin123",
  "confirmPassword": "admin123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Admin registered successfully",
  "data": {
    "user": {
      "id": 4,
      "name": "New Admin",
      "email": "newadmin@example.com",
      "role": "admin"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Note:** Only existing admin users can create new admin accounts.

#### Get Current User Profile
```http
GET /api/auth/me
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "Admin",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
}
```

#### Update Profile
```http
PUT /api/auth/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Updated",
  "email": "john.updated@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "id": 3,
      "name": "John Updated",
      "email": "john.updated@example.com",
      "role": "user"
    }
  }
}
```

#### Change Password
```http
PUT /api/auth/password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "oldPassword123",
  "newPassword": "newSecurePassword456",
  "confirmNewPassword": "newSecurePassword456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

### 📧 Contact API

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/contact` | Get contact information | Public |
| POST | `/api/contact` | Submit contact form | Public |

#### Get Contact Information
```http
GET /api/contact
```

**Response:**
```json
{
  "success": true,
  "data": {
    "company": "Node.js Express App",
    "email": "contact@example.com",
    "phone": "+1 (555) 123-4567",
    "address": {
      "street": "123 Main Street",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "country": "USA"
    },
    "social": {
      "twitter": "@nodeexpress",
      "github": "node-express-app"
    },
    "workingHours": {
      "monday": "9:00 AM - 5:00 PM",
      "tuesday": "9:00 AM - 5:00 PM",
      "wednesday": "9:00 AM - 5:00 PM",
      "thursday": "9:00 AM - 5:00 PM",
      "friday": "9:00 AM - 5:00 PM",
      "saturday": "Closed",
      "sunday": "Closed"
    }
  }
}
```

#### Submit Contact Form
```http
POST /api/contact
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "message": "Hello, I would like to inquire about your services."
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Thank you for your message! We will get back to you soon.",
  "data": {
    "name": "John Doe",
    "email": "john@example.com",
    "submittedAt": "2026-07-13T13:00:00.000Z"
  }
}
```

---

### 🏥 Health Check API

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/health` | Health check | Public |
| GET | `/health/ready` | Readiness check | Public |
| GET | `/health/live` | Liveness check | Public |

#### Health Check
```http
GET http://localhost:3333/health
```

**Response:**
```json
{
  "status": "OK",
  "uptime": 3600.5,
  "timestamp": 1689254400000,
  "date": "2026-07-13T13:00:00.000Z",
  "system": {
    "platform": "win32",
    "release": "10.0.19045",
    "totalMemory": "16384 MB",
    "freeMemory": "8192 MB",
    "cpus": 8,
    "loadAverage": [1.5, 1.2, 1.0]
  },
  "process": {
    "pid": 12345,
    "nodeVersion": "v18.17.0",
    "memoryUsage": {
      "rss": "50 MB",
      "heapTotal": "30 MB",
      "heapUsed": "20 MB",
      "external": "5 MB"
    }
  }
}
```

#### Readiness Check
```http
GET http://localhost:3333/health/ready
```

**Response:**
```json
{
  "status": "ready",
  "timestamp": 1689254400000,
  "services": {
    "database": "ready",
    "cache": "ready",
    "api": "ready"
  }
}
```

#### Liveness Check
```http
GET http://localhost:3333/health/live
```

**Response:**
```json
{
  "status": "alive",
  "timestamp": 1689254400000
}
```

---

### 📚 API Documentation (Swagger UI)

**URL:** `http://localhost:3333/api/docs`

Interactive Swagger UI for exploring and testing all API endpoints.

#### How to Use Swagger UI

**1. Open in Browser:**
```
http://localhost:3333/api/docs
```

**2. Test Public Endpoints (No Auth Required):**
- Click on any endpoint (e.g., `GET /api/products`)
- Click **"Try it out"**
- Fill in parameters if needed
- Click **"Execute"**
- View response

**3. Test Private Endpoints (Auth Required):**

Step 1 - Get a token:
```
POST /api/auth/login
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

Step 2 - Authorize in Swagger:
- Click **"Authorize"** button at top of page
- Enter: `Bearer YOUR_TOKEN_HERE`
- Click **"Authorize"**
- Now all private endpoints will use your token

Step 3 - Test protected endpoints:
- `GET /api/auth/me` - Get your profile
- `POST /api/products` - Create product (admin only)

#### Swagger Endpoints

| URL | Description |
|-----|-------------|
| `/api/docs` | Swagger UI (interactive documentation) |
| `/api/docs.json` | OpenAPI JSON specification |

#### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | admin123 |
| User | user@example.com | user123 |

---

### 🏠 Root Endpoint

```http
GET http://localhost:3333/
```

**Response:**
```json
{
  "success": true,
  "message": "Welcome to the Node.js Express API",
  "version": "1.0.0",
  "documentation": "/api/docs",
  "health": "/health"
}
```

---

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  }
}
```

### Common HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (invalid/missing token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 429 | Too Many Requests (rate limit exceeded) |
| 500 | Internal Server Error |

---

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run unit tests
npm run test:unit

# Run integration tests
npm run test:integration

# Run tests with coverage
npm test -- --coverage
```

---

## Linting

```bash
# Check for linting errors
npm run lint

# Fix linting errors
npm run lint:fix

# Format code
npm run format
```

---

## Project Structure

```
node-express-app/
├── src/
│   ├── config/
│   │   └── env.js              # Environment configuration with validation
│   ├── controllers/
│   │   ├── authController.js   # Authentication business logic
│   │   └── productController.js # Product business logic
│   ├── middleware/
│   │   ├── auth.js             # JWT authentication & authorization
│   │   ├── error.js            # Error handling & custom ApiError class
│   │   ├── logger.js           # Request logging with Morgan
│   │   ├── security.js         # Helmet, CORS, rate limiting
│   │   └── validate.js         # Joi validation schemas & middleware
│   ├── models/                 # Database models (placeholder)
│   ├── routes/
│   │   ├── authRoutes.js       # Authentication routes
│   │   ├── contactRoutes.js    # Contact form routes
│   │   ├── healthRoutes.js     # Health check routes
│   │   └── productRoutes.js    # Product CRUD routes
│   ├── utils/
│   │   └── logger.js           # Winston logger configuration
│   └── server.js               # Main server entry point
├── tests/
│   ├── integration/            # API integration tests
│   │   ├── auth.test.js
│   │   ├── health.test.js
│   │   └── products.test.js
│   └── unit/                   # Unit tests (placeholder)
├── public/                     # Static files
│   └── index.html              # API landing page
├── .env.example                # Environment variables template
├── .eslintrc.js                # ESLint configuration
├── .prettierrc                 # Prettier configuration
├── .gitignore                  # Git ignore rules
├── .dockerignore               # Docker ignore rules
├── Dockerfile                  # Docker build configuration
├── docker-compose.yml          # Docker Compose (API + MongoDB + Redis)
├── jest.config.js              # Jest test configuration
├── package.json                # Project dependencies & scripts
└── README.md                   # This file
```

---

## Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| NODE_ENV | Environment mode | development | Yes |
| PORT | Server port | 3333 | Yes |
| CORS_ORIGIN | Allowed origins (comma-separated) | http://localhost:5500 | No |
| RATE_LIMIT_WINDOW_MS | Rate limit window (ms) | 900000 (15 min) | No |
| RATE_LIMIT_MAX_REQUESTS | Max requests per window | 100 | No |
| LOG_LEVEL | Logging level | info | No |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/node-express-app | No |
| JWT_SECRET | JWT secret key | - | Yes |
| JWT_EXPIRES_IN | JWT token expiration | 24h | No |

---

## Request Validation

The API uses **Joi** for request validation. The `validate` middleware runs before controllers, ensuring incoming data matches expected schemas.

### Where Validation is Applied

| Route | Schema | Purpose |
|-------|--------|---------|
| `POST /api/products` | `schemas.product.create` | Validate new product data |
| `PUT /api/products/:id` | `schemas.product.update` | Validate product update |
| `POST /api/auth/register` | `schemas.user.register` | Validate registration data |
| `POST /api/auth/register-admin` | `schemas.user.register` | Validate admin registration data |
| `POST /api/auth/login` | `schemas.user.login` | Validate login credentials |
| `POST /api/contact` | `schemas.contact` | Validate contact form |

### Validation Flow

```
Client Request
    ↓
Route Handler
    ↓
validate(schema) middleware
    ↓ (if valid)
Controller
    ↓
Response

    ↓ (if invalid)
400 Error with details
```

### Available Schemas

#### Product Schemas
```javascript
// schemas.product.create
{
  name: string (2-100 chars, required),
  price: number (positive, required),
  description: string (max 500 chars, optional),
  category: string (max 50 chars, optional),
  inStock: boolean (optional)
}

// schemas.product.update
{
  name: string (2-100 chars, optional),
  price: number (positive, optional),
  description: string (max 500 chars, optional),
  category: string (max 50 chars, optional),
  inStock: boolean (optional)
}
```

#### User Schemas
```javascript
// schemas.user.register
{
  name: string (2-50 chars, required),
  email: string (valid email, required),
  password: string (8-128 chars, required),
  confirmPassword: string (must match password, required)
}

// schemas.user.login
{
  email: string (valid email, required),
  password: string (required)
}
```

#### Contact Schema
```javascript
// schemas.contact
{
  name: string (2-50 chars, required),
  email: string (valid email, required),
  message: string (10-1000 chars, required)
}
```

### Validation Error Response

When validation fails, the API returns a `400` error:

```json
{
  "success": false,
  "error": {
    "message": "Validation error",
    "details": [
      {
        "field": "email",
        "message": "\"email\" must be a valid email"
      },
      {
        "field": "password",
        "message": "\"password\" length must be at least 8 characters"
      }
    ]
  }
}
```

---

## Authentication & Authorization

The API uses **JWT-based authentication** with **role-based access control**. The `authenticate` and `authorize` middleware protect routes.

### Where Authentication is Applied

| Route | Middleware | Access Level |
|-------|------------|--------------|
| `POST /api/products` | `authenticate` + `authorize('admin')` | Admin only |
| `PUT /api/products/:id` | `authenticate` + `authorize('admin')` | Admin only |
| `DELETE /api/products/:id` | `authenticate` + `authorize('admin')` | Admin only |
| `POST /api/auth/register-admin` | `authenticate` + `authorize('admin')` | Admin only |
| `GET /api/auth/me` | `authenticate` | Any logged-in user |
| `PUT /api/auth/me` | `authenticate` | Any logged-in user |
| `PUT /api/auth/password` | `authenticate` | Any logged-in user |

### Authentication Flow

```
Request with JWT Token
    ↓
authenticate middleware
    ↓ (valid token)
Attach user to req.user
    ↓
authorize(roles) middleware (if required)
    ↓ (user role matches)
Controller
    ↓
Response

    ↓ (invalid/missing token)
401 Unauthorized Error
```

### Middleware Functions

#### `authenticate`
- Checks for `Authorization: Bearer <token>` header
- Verifies JWT token signature
- Attaches user object to `req.user`
- Returns 401 if token is invalid or missing

#### `authorize(...roles)`
- Checks if `req.user.role` is in allowed roles
- Returns 403 if user doesn't have required role
- Used for admin-only routes

### Demo Users

| Email | Password | Role | Permissions |
|-------|----------|------|-------------|
| admin@example.com | admin123 | admin | Create, Update, Delete products |
| user@example.com | user123 | user | Read-only access |

### Protected Route Examples

**Admin-only route (Create Product):**
```http
POST /api/products
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{
  "name": "New Product",
  "price": 29.99
}
```

**Any logged-in user (Get Profile):**
```http
GET /api/auth/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Public route (No auth needed):**
```http
GET /api/products
```

### Authorization Errors

**Missing token:**
```json
{
  "success": false,
  "error": {
    "message": "Access denied. No token provided."
  }
}
```

**Invalid token:**
```json
{
  "success": false,
  "error": {
    "message": "Invalid token"
  }
}
```

**Insufficient permissions:**
```json
{
  "success": false,
  "error": {
    "message": "Insufficient permissions"
  }
}
```

---

## Security Features

- **Helmet**: Sets various HTTP headers for security
- **CORS**: Configurable Cross-Origin Resource Sharing
- **Rate Limiting**: Prevents brute force attacks (100 requests per 15 minutes)
- **XSS Protection**: Sanitizes user input against XSS attacks
- **NoSQL Injection**: Prevents NoSQL injection attacks
- **HTTP Parameter Pollution**: Prevents HPP attacks
- **Input Validation**: Validates all incoming data with Joi (see [Request Validation](#request-validation))
- **JWT Authentication**: Token-based authentication (see [Authentication & Authorization](#authentication--authorization))
- **Role-Based Access**: Admin and user roles with different permissions
- **Error Handling**: Secure error responses without sensitive data exposure
- **Non-root User**: Docker container runs as non-root user

> 📖 See [SECURITY.md](SECURITY.md) for detailed explanations of each security middleware.

---

## Docker Services

When running with Docker Compose, the following services are available:

| Service | Port | Description |
|---------|------|-------------|
| api | 3333 | Node.js Express API |
| mongodb | 27017 | MongoDB database |
| mongo-express | 8081 | MongoDB admin UI |
| redis | 6379 | Redis cache |

---

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Acknowledgments

- [Express.js](https://expressjs.com/) - Fast, unopinionated, minimalist web framework for Node.js
- [Joi](https://github.com/hapijs/joi) - Object schema validation
- [Helmet](https://helmetjs.github.io/) - Helps secure Express apps
- [Winston](https://github.com/winstonjs/winston) - A logger for just about everything
- [Jest](https://jestjs.io/) - JavaScript testing framework
- [Supertest](https://github.com/visionmedia/supertest) - HTTP assertions for testing
