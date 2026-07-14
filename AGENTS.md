# Agent Instructions for Node.js Express Project

## Project Overview
This is a simple Node.js Express REST API server with CORS-enabled frontend integration. It demonstrates basic HTTP routing, middleware patterns, and performance testing.

**Main entry point**: `server.js` (runs on `http://localhost:3000`)

## Stack & Dependencies
- **Runtime**: Node.js
- **Framework**: Express 5.2.1
- **Middleware**: CORS, custom request logging, response timing
- **Testing**: Apache JMeter (in `jmeter/` directory)
- **Frontend**: Vanilla JS with Fetch API (`index.html`, `contact.html`)

## Architecture

### Core Files
| File | Purpose |
|------|---------|
| `server.js` | Main app setup, middleware, root routes |
| `product.js` | Product API routes (GET /products, GET /products/:id) |
| `index.html` | Frontend page - fetches and displays products |
| `contact.html` | Frontend form - submits contact data via POST |
| `package.json` | Dependencies (Express, CORS) |
| `settings.json` | Environment configuration |

### Middleware Stack
1. **Logging**: Logs HTTP method, path, status code, and response duration
2. **CORS**: Allows requests from `http://localhost:5500` and `http://127.0.0.1:5500` (Live Server frontend)
3. **Body parsing**: Built-in `express.json()` for JSON payloads

## Development Workflow

### Setup
```bash
npm install
node server.js  # Starts server on http://localhost:3000
```

### Frontend Testing
- Use VS Code Live Server extension on `index.html` or `contact.html`
- Runs on `http://127.0.0.1:5500` (CORS allowlist includes this)
- Fetch requests automatically target `http://localhost:3000`

### Load Testing
```bash
jmeter -n -t plan/node-js-express-load-test.jmx -l logs/all-results.jtl -e -o all-report
```
Results in `jmeter/all-report/` directory.

## Key Conventions

- **Modular routing**: API endpoints organized by feature in separate modules (`product.js`)
- **In-memory data**: No database; product data regenerated on each request
- **REST conventions**: GET for retrieval, POST for submission
- **CORS configuration**: Explicit origin whitelist; update `server.js` line with CORS setup if adding new frontend URLs
- **Response timing**: Middleware tracks request duration in milliseconds
- **Error handling**: Frontend uses `.catch()` on fetch promises

## Common Tasks for AI Agents

### Adding a New API Endpoint
1. Create a new route module (e.g., `users.js`) using Express Router
2. Export routes using `module.exports = router`
3. Import and mount in `server.js` using `app.use('/api/users', require('./users'))`
4. Logging and CORS middleware automatically apply to new routes

### Modifying CORS Origins
Update the `cors()` call in `server.js` to add/remove allowed origins.

### Frontend Debugging
- Check browser console for fetch errors
- Verify Live Server is running on port 5500
- Confirm server is running on port 3000
- Use `curl http://localhost:3000/products` to test API directly

### Performance Analysis
- JMeter tests saved in `plan/` directory
- Results generated in `jmeter/all-report/` after running test command
- Check response times and error rates in report dashboard

## Testing Endpoints

**Products API**:
```
GET http://localhost:3000/products       # All products
GET http://localhost:3000/products/1     # Product by ID
```

**Contact Form**:
```
POST http://localhost:3000/api/contact
Body: { "name": "John", "email": "john@example.com", "message": "..." }
```
