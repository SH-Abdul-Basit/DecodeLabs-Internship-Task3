/**
 * routes/protected.js — Routes behind the Bouncer (JWT middleware)
 *
 * Every route in this file is wrapped with the `authenticate` middleware.
 * The middleware already verified the token and attached req.user before
 * any handler here runs.
 *
 * GET  /api/dashboard  — personal dashboard data
 * GET  /api/profile    — user profile
 */

const express      = require('express');
const authenticate = require('../middleware/authenticate');
const db           = require('../db');

const router = express.Router();

// Apply the Bouncer to all routes in this file
router.use(authenticate);

// ── GET /api/dashboard ──────────────────────────────────────────────────────
router.get('/dashboard', (req, res) => {
  res.status(200).json({
    message: `Welcome back, ${req.user.email}!`,
    data: {
      userId: req.user.id,
      stats: {
        projectsCompleted: 3,
        currentProject: 'Project 3 — Secure Authentication System',
        badge: '🔐 Security Engineer',
      },
    },
  });
});

// ── GET /api/profile ────────────────────────────────────────────────────────
router.get('/profile', (req, res) => {
  const user = db.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  res.status(200).json({
    profile: {
      id: user.id,
      email: user.email,
      // passwordHash is NEVER returned in any response
    },
  });
});

module.exports = router;
