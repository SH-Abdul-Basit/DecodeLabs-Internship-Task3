/**
 * db.js — SQLite database via sql.js (pure JS, no native build needed)
 *
 * The database file is saved to disk at ./data/auth.db so data
 * persists across server restarts.
 */

const initSqlJs = require('sql.js');
const fs        = require('fs');
const path      = require('path');

const DB_DIR  = path.join(__dirname, 'data');
const DB_PATH = path.join(DB_DIR, 'auth.db');

let db; // sql.js Database instance

async function init() {
  const SQL = await initSqlJs();

  // Load existing database file if it exists, otherwise create fresh
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    fs.mkdirSync(DB_DIR, { recursive: true });
    db = new SQL.Database();
  }

  // Create users table if it doesn't exist
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      email        TEXT    NOT NULL UNIQUE,
      passwordHash TEXT    NOT NULL
    )
  `);

  persist(); // save the schema immediately
  console.log('✅ SQLite database ready at', DB_PATH);
}

// Write the in-memory SQLite state back to disk
function persist() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

// ── Query helpers ────────────────────────────────────────────────────────────

function findByEmail(email) {
  const stmt   = db.prepare('SELECT * FROM users WHERE email = :email');
  const result = stmt.getAsObject({ ':email': email });
  stmt.free();
  return result.id ? result : null;
}

function findById(id) {
  const stmt   = db.prepare('SELECT * FROM users WHERE id = :id');
  const result = stmt.getAsObject({ ':id': id });
  stmt.free();
  return result.id ? result : null;
}

function create({ email, passwordHash }) {
  db.run(
    'INSERT INTO users (email, passwordHash) VALUES (:email, :hash)',
    { ':email': email, ':hash': passwordHash }
  );
  persist();

  // Return the newly inserted row
  return findByEmail(email);
}

module.exports = { init, findByEmail, findById, create };