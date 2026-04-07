const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');

const JWT_SECRET = process.env.JWT_SECRET || 'jwt_secret';

const requireAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Check if session exists and is valid
    const session = await Session.findOne({ token, user: decoded.id });
    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }

    // Get user and check if still exists
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    // Check auto-lock timeout
    const timeSinceLastActivity = Date.now() - user.lastActivity.getTime();
    const autoLockTimeout = user.settings.autoLockTimeout || 600000; // 10 minutes default
    
    if (timeSinceLastActivity > autoLockTimeout) {
      // Clean up expired session
      await Session.deleteOne({ token });
      return res.status(401).json({ error: 'Session expired due to inactivity' });
    }

    // Update last activity
    user.lastActivity = new Date();
    await user.save();

    req.user = { _id: user._id, email: user.email, username: user.username };
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({ error: 'Invalid token' });
  }
};

module.exports = requireAuth;