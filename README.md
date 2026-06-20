# Project 3 — Secure Authentication System
**DecodeLabs Industrial Training Kit · Batch 2026**

## Goal
Protect API routes using modern security standards — bcrypt password hashing, JWT generation on login, and middleware-guarded protected routes.

---

## Project Structure

```
auth-system/
├── index.js                  # Entry point — Express app & route mounting
├── db.js                     # In-memory user store (replace with real DB)
├── .env                      # Secrets (never commit this)
├── middleware/
│   └── authenticate.js       # The Bouncer — JWT verification middleware
└── routes/
    ├── auth.js               # POST /api/auth/register & /login (public)
    └── protected.js          # GET /api/dashboard & /profile (JWT-protected)
```

---

## Setup & Run

```bash
npm install
node index.js
```

The server starts at **http://localhost:3000**.

---

## API Reference

### Public Routes

#### `POST /api/auth/register`
Register a new user. Password is hashed with **bcrypt (12 rounds)** before storage.

**Request body:**
```json
{ "email": "user@example.com", "password": "mypassword123" }
```

**Success `201`:**
```json
{
  "message": "Account created successfully.",
  "user": { "id": 1, "email": "user@example.com" }
}
```

---

#### `POST /api/auth/login`
Verify credentials and receive a **JWT** (valid for 1 hour by default).

**Request body:**
```json
{ "email": "user@example.com", "password": "mypassword123" }
```

**Success `200`:**
```json
{
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": "1h"
}
```

---

### Protected Routes
Add the token to every request:
```
Authorization: Bearer <your_token_here>
```

#### `GET /api/dashboard`
Returns personalised dashboard data for the authenticated user.

**Success `200`:**
```json
{
  "message": "Welcome back, user@example.com!",
  "data": { "userId": 1, "stats": { ... } }
}
```

**No / invalid token `401`:**
```json
{ "error": "Unauthorized", "message": "Access denied. No token provided." }
```

---

#### `GET /api/profile`
Returns the user's profile (without the password hash).

---

## Testing with cURL

```bash
# 1. Register
curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"secret123"}' | jq

# 2. Login — save the token
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"secret123"}' | jq -r '.token')

# 3. Access protected dashboard
curl -s http://localhost:3000/api/dashboard \
  -H "Authorization: Bearer $TOKEN" | jq

# 4. Try without token — should get 401
curl -s http://localhost:3000/api/dashboard | jq
```

---

## Key Security Concepts (from the blueprint)

| Concept | Implementation |
|---|---|
| Password Hashing | `bcrypt.hash(password, 12)` — salted, slow by design |
| Never store plaintext | Only `passwordHash` is saved to the DB |
| JWT structure | `Header.Payload.Signature` signed with `JWT_SECRET` |
| Stateless auth | Server verifies the signature math; no session DB needed |
| The Bouncer | `authenticate` middleware runs before every protected handler |
| 401 vs 403 | 401 = identity unknown; 403 = known but lacks permission |

---

## Environment Variables (`.env`)

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 3000) |
| `JWT_SECRET` | Secret key for signing JWTs — use a long random string in production |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `1h`, `7d`) |
