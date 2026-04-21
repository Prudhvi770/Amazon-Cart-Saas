// backend/middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    // 1. Check Authorization header exists
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token — please log in' });
    }

    // 2. Extract token (format: "Bearer eyJ...")
    const token = authHeader.split(' ')[1];

    // 3. Verify token wasn't tampered with and isn't expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Load fresh user from DB (checks if user still exists/active)
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] } // never send password to routes
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'User no longer exists' });
    }

    // 5. Attach user to request object — available in all protected routes
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired — please log in again' });
    }
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Admin-only middleware (use after protect)
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

module.exports = { protect, adminOnly };