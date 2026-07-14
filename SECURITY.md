# Security Middleware Documentation

This document explains the security middleware used in this project and why each one is important.

---

## Overview

The security middleware is applied in `src/middleware/security.js` and protects the application from common web vulnerabilities.

```javascript
// src/middleware/security.js
const setupSecurityMiddleware = (app) => {
  app.use(helmet());           // Security headers
  app.use(cors(corsOptions));  // Cross-Origin Resource Sharing
  app.use(limiter);            // Rate limiting
  app.use(mongoSanitize());   // NoSQL injection prevention
  app.use(xss());             // XSS prevention
  app.use(hpp());             // HTTP parameter pollution prevention
  app.disable('x-powered-by'); // Hide server info
};
```

---

## 1. Helmet

### What is it?
**Helmet** is a collection of 15+ middleware functions that set various HTTP security headers.

### What does it solve?
- Prevents **clickjacking** attacks
- Prevents **MIME type sniffing**
- Enables **XSS protection** in browsers
- Controls **referrer information**
- Enforces **HTTPS** (in production)
- And many more...

### How it works?
```javascript
app.use(helmet());
```

### Headers it sets:

| Header | Purpose | Example Value |
|--------|---------|---------------|
| `X-Content-Type-Options` | Prevents MIME sniffing | `nosniff` |
| `X-Frame-Options` | Prevents clickjacking | `DENY` |
| `X-XSS-Protection` | Enables XSS filter | `1; mode=block` |
| `Strict-Transport-Security` | Enforces HTTPS | `max-age=31536000` |
| `Content-Security-Policy` | Controls resource loading | `default-src 'self'` |
| `Referrer-Policy` | Controls referrer info | `no-referrer` |
| `X-Powered-By` | Hides server info | (removed) |

### Example Attack Prevented:

**Clickjacking:**
```html
<!-- Attacker's malicious page -->
<iframe src="https://your-bank.com" style="opacity:0"></iframe>
<button style="position:absolute;top:100px;left:100px">
  Click to win!
</button>
```
User thinks they're clicking "Click to win" but actually clicking something on your site.

**Helmet prevents this by setting:**
```
X-Frame-Options: DENY
```

---

## 2. CORS (Cross-Origin Resource Sharing)

### What is it?
**CORS** is a security mechanism that controls which websites can access your API.

### What does it solve?
- Prevents **unauthorized websites** from calling your API
- Protects against **CSRF attacks**
- Controls **browser behavior** for cross-origin requests

### How it works?
```javascript
const corsOptions = {
  origin: ['http://localhost:5500', 'http://localhost:3333'],
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
```

### The Problem:

**Without CORS:**
```
Browser (evil-site.com) → fetch('http://localhost:3333/api/products')
                         → ✅ Blocked by browser (different origin)
```

**With CORS:**
```
Browser (localhost:5500) → fetch('http://localhost:3333/api/products')
                         → ✅ Allowed (origin in whitelist)
```

### What is "Origin"?
```
http://localhost:5500  ← Different origin
http://localhost:3333  ← Different origin
https://localhost:3333 ← Different protocol (HTTP vs HTTPS)
```

### Example Attack Prevented:

**CSRF (Cross-Site Request Forgery):**
```html
<!-- On evil-site.com -->
<img src="http://your-api.com/delete-account" />
```
Without CORS, this could delete user's account if they're logged in.

---

## 3. Rate Limiting

### What is it?
**Rate limiting** restricts how many requests a client can make in a time period.

### What does it solve?
- Prevents **brute force attacks**
- Prevents **DDoS attacks**
- Prevents **API abuse**
- Protects **server resources**

### How it works?
```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,                    // 100 requests per window
  message: {
    error: 'Too many requests from this IP, please try again later.'
  }
});
app.use('/api', limiter);
```

### Example Attack Prevented:

**Brute Force Login:**
```
Attacker tries: admin@example.com + password1
Attacker tries: admin@example.com + password2
Attacker tries: admin@example.com + password3
... (thousands of attempts)
```

**With Rate Limiting:**
```
Request 1-100: ✅ Allowed
Request 101:   ❌ 429 Too Many Requests
Request 102:   ❌ 429 Too Many Requests
... (blocked for 15 minutes)
```

### Rate Limit Response:
```json
{
  "error": "Too many requests from this IP, please try again later."
}
```

---

## 4. XSS (Cross-Site Scripting)

### What is it?
**XSS** is an attack where malicious scripts are injected into web pages.

### What does it solve?
- Prevents **script injection** in user input
- Protects against **stored XSS**
- Protects against **reflected XSS**

### How it works?
```javascript
app.use(xss());
```

### The Problem:

**Without XSS protection:**
```javascript
// User submits:
{
  "name": "<script>stealCookies()</script>",
  "email": "hacker@evil.com"
}

// If displayed on a page:
<h1><script>stealCookies()</script></h1>
// Script executes! Cookies stolen!
```

**With XSS protection:**
```javascript
// User submits:
{
  "name": "<script>stealCookies()</script>",
  "email": "hacker@evil.com"
}

// Gets sanitized to:
{
  "name": "&lt;script&gt;stealCookies()&lt;/script&gt;",
  "email": "hacker@evil.com"
}
// Script doesn't execute, just displays as text
```

### Types of XSS:

| Type | Description | Example |
|------|-------------|---------|
| **Stored XSS** | Malicious script stored in database | Comment field with `<script>` |
| **Reflected XSS** | Script in URL parameters | `?name=<script>alert(1)</script>` |
| **DOM XSS** | Script manipulates DOM | `document.location.hash` |

---

## 5. HPP (HTTP Parameter Pollution)

### What is it?
**HPP** prevents attacks where the same query parameter is sent multiple times.

### What does it solve?
- Prevents **parameter pollution attacks**
- Prevents **cache poisoning**
- Prevents **backend confusion**

### How it works?
```javascript
app.use(hpp());
```

### The Problem:

**Without HPP:**
```http
GET /api/products?category=Electronics&category=Books
```

Express receives:
```javascript
req.query.category = ['Electronics', 'Books']  // Array!
```

This can cause:
- Unexpected behavior in queries
- Cache poisoning
- Security bypasses

**With HPP:**
```http
GET /api/products?category=Electronics&category=Books
```

Express receives:
```javascript
req.query.category = 'Books'  // Last value only
```

### Example Attack:

**Cache Poisoning:**
```http
GET /api/products?page=1&page=../../etc/passwd
```
Without HPP, this could bypass security checks.

---

## 6. MongoDB Sanitization

### What is it?
**mongo-sanitize** prevents NoSQL injection attacks in MongoDB queries.

### What does it solve?
- Prevents **NoSQL injection**
- Prevents **MongoDB operator injection**

### How it works?
```javascript
app.use(mongoSanitize());
```

### The Problem:

**Without sanitization:**
```javascript
// User submits:
{
  "email": { "$gt": "" },
  "password": "anything"
}

// MongoDB query:
db.users.findOne({ email: { "$gt": "" } })
// Returns first user! Bypasses authentication!
```

**With sanitization:**
```javascript
// User submits:
{
  "email": { "$gt": "" },
  "password": "anything"
}

// Gets sanitized to:
{
  "email": "",
  "password": "anything"
}
// Query fails, authentication works correctly
```

---

## 7. X-Powered-By

### What is it?
A header that reveals what technology your server uses.

### What does it solve?
- Prevents **targeted attacks**
- Hides **server technology**

### How it works?
```javascript
app.disable('x-powered-by');
```

### The Problem:

**Without disabling:**
```
X-Powered-By: Express
```
Attacker knows you use Express, can search for Express vulnerabilities.

**With disabling:**
```
X-Powered-By: (header removed)
```
Attacker doesn't know what technology you use.

---

## Summary

| Middleware | Protection | Layer |
|-----------|------------|-------|
| **Helmet** | Security headers | HTTP Headers |
| **CORS** | Cross-origin requests | Browser |
| **Rate Limiting** | Brute force, DDoS | Request Limit |
| **XSS-clean** | Script injection | Input |
| **HPP** | Parameter pollution | Query |
| **mongo-sanitize** | NoSQL injection | Database |

---

## Testing Security

### Test CORS:
```bash
# From allowed origin (should work)
curl -H "Origin: http://localhost:5500" http://localhost:3333/api/products

# From blocked origin (should fail)
curl -H "Origin: http://evil-site.com" http://localhost:3333/api/products
```

### Test Rate Limiting:
```bash
# Send 101 requests quickly
for i in {1..101}; do
  curl http://localhost:3333/api/products
done
# Last request should return 429
```

### Test XSS:
```bash
curl -X POST http://localhost:3333/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"<script>alert(1)</script>","email":"test@test.com","message":"Hello"}'
# Name should be sanitized
```

---

## References

- [Helmet Documentation](https://helmetjs.github.io/)
- [CORS Documentation](https://expressjs.com/en/resources/middleware/cors.html)
- [express-rate-limit](https://github.com/express-rate-limit/express-rate-limit)
- [xss-clean](https://github.com/jsonz/xss-clean)
- [hpp](https://github.com/anncwb/hpp)
- [express-mongo-sanitize](https://github.com/fiznool/express-mongo-sanitize)
