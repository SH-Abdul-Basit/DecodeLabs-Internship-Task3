/**
 * routes/auth.js — Registration & Login
 *
 * POST /api/auth/register
 *   - Validates input
 *   - Hashes the password with bcrypt (salted, slow by design)
 *   - Saves the user (email + hash only — never the plaintext password)
 *
 * POST /api/auth/login
 *   - Finds the user by email
 *   - Uses bcrypt.compare to verify the password against the stored hash
 *   - On success, signs and returns a JWT (Header.Payload.Signature)
 */

const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const db       = require('../db');

const router = express.Router();

// ── bcrypt work factor ──────────────────────────────────────────────────────
// 12 rounds ≈ 250 ms per hash on a modern server — invisible to a human but
// financially devastating for an attacker brute-forcing billions of guesses.
const SALT_ROUNDS = 12;

// ── POST /api/auth/register ─────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    // Prevent duplicate accounts
    if (db.findByEmail(email)) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    // THE GOLDEN RULE: we never store plaintext. We hash.
    // bcrypt automatically generates and embeds a cryptographic salt,
    // making every hash unique even for identical passwords.
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = db.create({ email, passwordHash });

    res.status(201).json({
      message: 'Account created successfully.',
      user: { id: user.id, email: user.email },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ── POST /api/auth/login ────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    // Find the user
    const user = db.findByEmail(email);
    if (!user) {
      // Intentionally vague: don't reveal whether the email exists
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Compare supplied password against the stored hash (constant-time check)
    const passwordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Sign the JWT — Header.Payload.Signature
    // Payload carries non-sensitive identity claims only.
    // sub (subject) = user's unique ID; standard JWT claim (RFC 7519)
    const token = jwt.sign(
      { sub: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    res.status(200).json({
      message: 'Login successful.',
      token,
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;
