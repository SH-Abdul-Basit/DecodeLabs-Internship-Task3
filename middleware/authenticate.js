/**
 * middleware/authenticate.js
 *
 * The Bouncer — inspects the Authorization: Bearer <token> header
 * on every protected route before the main handler runs.
 *
 * Flow (from the project blueprint):
 *  1. No token present          → 401 Unauthorized
 *  2. Token signature invalid   → 401 Unauthorized
 *  3. Token expired             → 401 Unauthorized
 *  4. All checks pass           → attach req.user, call next()
 */

const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];

  // Step 1: check token existence
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Access denied. No token provided.',
    });
  }

  const token = authHeader.split(' ')[1];

  // Steps 2 & 3: verify signature and expiry
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.sub, email: decoded.email }; // attach to request
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Token has expired. Please log in again.',
      });
    }
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid token. Access denied.',
    });
  }
}

module.exports = authenticate;
