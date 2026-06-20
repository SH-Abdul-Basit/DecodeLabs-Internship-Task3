/**
 * index.js — Entry point
 *
 * Project 3: Secure Authentication System
 * DecodeLabs Industrial Training Kit · Batch 2026
 */

require('dotenv').config();

const express         = require('express');
const db              = require('./db');
const authRoutes      = require('./routes/auth');
const protectedRoutes = require('./routes/protected');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    project: 'Project 3 — Secure Authentication System',
    status:  'running',
    database: 'SQLite (data/auth.db)',
    endpoints: {
      public:    ['POST /api/auth/register', 'POST /api/auth/login'],
      protected: ['GET /api/dashboard  (Bearer token required)', 'GET /api/profile  (Bearer token required)'],
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api',      protectedRoutes);

app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));

app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

// Initialise SQLite first, then start listening
db.init().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🔐 Secure Auth Server running on http://localhost:${PORT}`);
    console.log('   Public  → POST /api/auth/register | POST /api/auth/login');
    console.log('   Private → GET /api/dashboard      | GET /api/profile\n');
  });
}).catch((err) => {
  console.error('Failed to initialise database:', err);
  process.exit(1);
});