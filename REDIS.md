# Redis API Reference

This document explains all Redis commands used in the Node.js Express project services.

## Table of Contents

- [String Commands](#string-commands)
- [Hash Commands](#hash-commands)
- [Set Commands](#set-commands)
- [Sorted Set Commands](#sorted-set-commands)
- [List Commands](#list-commands)
- [Key Commands](#key-commands)
- [Data Structure Patterns](#data-structure-patterns)

---

## String Commands

### GET

**Syntax:** `GET key`

Retrieves the value of a string key.

```javascript
// Get user ID by email
const userId = await redis.get('user:email:admin@example.com');
// Returns: "1" (string)
```

**Use in project:** Looking up user ID from email index.

---

### SET

**Syntax:** `SET key value [EX seconds] [PX milliseconds] [NX|XX]`

Sets the value of a string key.

```javascript
// Store user ID by email
await redis.set('user:email:admin@example.com', '1');

// With expiration (TTL)
await redis.set('session:abc123', 'user1', 'EX', 3600); // Expires in 1 hour
```

**Use in project:** Creating email-to-ID index for user lookup.

---

### INCR

**Syntax:** `INCR key`

Atomically increments the integer value of a key by 1. Creates the key with value 0 if it doesn't exist.

```javascript
// Auto-increment product ID
const id = await redis.incr('products:counter');
// First call: returns 1
// Second call: returns 2
// Third call: returns 3
```

**Use in project:** Generating unique auto-increment IDs for products, users, and contacts.

**Why atomic?** Multiple concurrent requests won't get the same ID.

---

### DEL

**Syntax:** `DEL key [key ...]`

Deletes one or more keys.

```javascript
// Delete single key
await redis.del('product:1');

// Delete multiple keys
await redis.del('user:1', 'user:email:user@example.com');
```

**Use in project:** Removing data when deleting products, users, or contacts.

---

## Hash Commands

### HGETALL

**Syntax:** `HGETALL key`

Returns all fields and values of a hash.

```javascript
// Get complete product
const product = await redis.hgetall('product:1');
// Returns:
// {
//   id: "1",
//   name: "Mouse",
//   price: "10",
//   description: "Wireless mouse",
//   category: "Electronics",
//   inStock: "true",
//   createdAt: "2026-08-06T10:00:00.000Z",
//   updatedAt: "2026-08-06T10:00:00.000Z"
// }
```

**Use in project:** Retrieving complete product, user, or contact objects.

---

### HMSET

**Syntax:** `HMSET key field value [field value ...]`

Sets multiple fields in a hash.

```javascript
// Create/update product
await redis.hmset('product:1', {
  id: '1',
  name: 'Mouse',
  price: '10',
  description: 'Wireless mouse',
  category: 'Electronics',
  inStock: 'true',
  createdAt: '2026-08-06T10:00:00.000Z',
  updatedAt: '2026-08-06T10:00:00.000Z'
});
```

**Use in project:** Storing and updating product, user, or contact objects.

---

## Set Commands

### SADD

**Syntax:** `SADD key member [member ...]`

Adds one or more members to a set.

```javascript
// Add user to users set
await redis.sadd('users:ids', '1');
await redis.sadd('users:ids', '2', '3'); // Add multiple
```

**Use in project:** Tracking all user IDs in a set for enumeration.

---

### SMEMBERS

**Syntax:** `SMEMBERS key`

Returns all members of a set.

```javascript
// Get all user IDs
const userIds = await redis.smembers('users:ids');
// Returns: ["1", "2", "3"]
```

**Use in project:** Getting all user IDs to iterate and retrieve users.

---

### SREM

**Syntax:** `SREM key member [member ...]`

Removes one or more members from a set.

```javascript
// Remove user from set
await redis.srem('users:ids', '2');
// Returns: 1 (number of members removed)
```

**Use in project:** Removing user ID when deleting a user.

---

### SCARD

**Syntax:** `SCARD key`

Returns the number of members in a set.

```javascript
// Get user count
const count = await redis.scard('users:ids');
// Returns: 3
```

**Use in project:** Counting total users for seed data check.

---

## Sorted Set Commands

### ZADD

**Syntax:** `ZADD key score member [score member ...]`

Adds one or more members with scores to a sorted set.

```javascript
// Add product with ID as score
await redis.zadd('products:ids', 1, '1');
await redis.zadd('products:ids', 2, '2');

// Add multiple at once
await redis.zadd('products:ids', 1, '1', 2, '2', 3, '3');
```

**Use in project:** Storing product IDs ordered by their numeric ID.

**Why sorted set?** Enables ordering and range queries on product IDs.

---

### ZRANGE

**Syntax:** `ZRANGE key start stop [WITHSCORES]`

Returns a range of members from a sorted set (ordered by score, low to high).

```javascript
// Get all products (all IDs)
const productIds = await redis.zrange('products:ids', 0, -1);
// Returns: ["1", "2", "3", "4", "5"]

// Get first 10 products
const first10 = await redis.zrange('products:ids', 0, 9);

// Get with scores
const withScores = await redis.zrange('products:ids', 0, -1, 'WITHSCORES');
// Returns: ["1", "1", "2", "2", "3", "3", ...] (member, score alternating)
```

**Use in project:** Getting all product IDs for iteration and pagination.

---

### ZREM

**Syntax:** `ZREM key member [member ...]`

Removes one or more members from a sorted set.

```javascript
// Remove product from sorted set
await redis.zrem('products:ids', '3');
// Returns: 1 (number of members removed)
```

**Use in project:** Removing product ID when deleting a product.

---

### ZCARD

**Syntax:** `ZCARD key`

Returns the number of members in a sorted set.

```javascript
// Get product count
const count = await redis.zcard('products:ids');
// Returns: 5
```

**Use in project:** Counting total products for seed data check.

---

## List Commands

### RPUSH

**Syntax:** `RPUSH key element [element ...]`

Appends one or more elements to the end (right) of a list.

```javascript
// Add contact to list
await redis.rpush('contacts:ids', '1');
await redis.rpush('contacts:ids', '2', '3');
```

**Use in project:** Adding contact IDs in insertion order (newest at end).

---

### LRANGE

**Syntax:** `LRANGE key start stop`

Returns a range of elements from a list.

```javascript
// Get all contact IDs
const contactIds = await redis.lrange('contacts:ids', 0, -1);
// Returns: ["1", "2", "3"]

// Get first 10 contacts
const first10 = await redis.lrange('contacts:ids', 0, 9);
```

**Use in project:** Getting contact IDs for pagination.

---

### LREM

**Syntax:** `LREM key count value`

Removes elements from a list by value.

```javascript
// Remove all occurrences
await redis.lrem('contacts:ids', 0, '2');
// Removes all "2" from list

// Remove first occurrence only
await redis.lrem('contacts:ids', 1, '2');

// Remove last occurrence only
await redis.lrem('contacts:ids', -1, '2');
```

**Count behavior:**
- `count > 0`: Remove first `count` occurrences (left to right)
- `count < 0`: Remove last `|count|` occurrences (right to left)
- `count = 0`: Remove all occurrences

**Use in project:** Removing specific contact ID from list.

---

### LLEN

**Syntax:** `LLEN key`

Returns the length of a list.

```javascript
// Get contact count
const count = await redis.llen('contacts:ids');
// Returns: 3
```

**Use in project:** Counting total contacts for pagination.

---

## Data Structure Patterns

### Products (Sorted Set + Hash)

```
products:counter        -> "5" (INCR for next ID)
products:ids            -> Sorted Set {1, 2, 3, 4, 5} (ordered by score)
product:1               -> Hash {id, name, price, ...}
product:2               -> Hash {id, name, price, ...}
...
```

**Operations:**
```javascript
// Create product
const id = await redis.incr('products:counter');
await redis.hmset(`product:${id}`, productData);
await redis.zadd('products:ids', id, id.toString());

// Get all products
const ids = await redis.zrange('products:ids', 0, -1);
for (const id of ids) {
  const product = await redis.hgetall(`product:${id}`);
}

// Delete product
await redis.del(`product:${id}`);
await redis.zrem('products:ids', id.toString());
```

---

### Users (Set + Hash + String)

```
users:counter           -> "2" (INCR for next ID)
users:ids               -> Set {1, 2} (all user IDs)
user:1                  -> Hash {id, name, email, password, role, ...}
user:2                  -> Hash {id, name, email, password, role, ...}
user:email:admin@...    -> "1" (email to ID lookup)
user:email:user@...     -> "2" (email to ID lookup)
```

**Operations:**
```javascript
// Create user
const id = await redis.incr('users:counter');
await redis.hmset(`user:${id}`, userData);
await redis.sadd('users:ids', id.toString());
await redis.set(`user:email:${email}`, id.toString());

// Find user by email
const userId = await redis.get('user:email:admin@example.com');
const user = await redis.hgetall(`user:${userId}`);

// Delete user
await redis.del(`user:${id}`);
await redis.srem('users:ids', id.toString());
await redis.del(`user:email:${email}`);
```

---

### Contacts (List + Hash)

```
contacts:counter        -> "3" (INCR for next ID)
contacts:ids            -> List [1, 2, 3] (ordered by insertion time)
contact:1               -> Hash {id, name, email, message, submittedAt}
contact:2               -> Hash {id, name, email, message, submittedAt}
contact:3               -> Hash {id, name, email, message, submittedAt}
```

**Operations:**
```javascript
// Create contact
const id = await redis.incr('contacts:counter');
await redis.hmset(`contact:${id}`, contactData);
await redis.rpush('contacts:ids', id.toString());

// Get contacts (newest first)
const ids = await redis.lrange('contacts:ids', 0, -1);
const reversed = ids.reverse(); // Newest first

// Delete contact
await redis.del(`contact:${id}`);
await redis.lrem('contacts:ids', 0, id.toString());
```

---

## Summary Table

| Command | Type | Complexity | Use Case |
|---------|------|------------|----------|
| `GET` | String | O(1) | Get value by key |
| `SET` | String | O(1) | Set key-value pair |
| `INCR` | String | O(1) | Auto-increment counter |
| `DEL` | Key | O(N) | Delete keys |
| `HGETALL` | Hash | O(N) | Get all hash fields |
| `HMSET` | Hash | O(N) | Set multiple hash fields |
| `SADD` | Set | O(1) | Add to set |
| `SMEMBERS` | Set | O(N) | Get all set members |
| `SREM` | Set | O(1) | Remove from set |
| `SCARD` | Set | O(1) | Get set size |
| `ZADD` | Sorted Set | O(log N) | Add with score |
| `ZRANGE` | Sorted Set | O(log N + M) | Get range by score |
| `ZREM` | Sorted Set | O(log N) | Remove by member |
| `ZCARD` | Sorted Set | O(1) | Get sorted set size |
| `RPUSH` | List | O(1) | Append to list end |
| `LRANGE` | List | O(S + N) | Get list range |
| `LREM` | List | O(N) | Remove by value |
| `LLEN` | List | O(1) | Get list length |
