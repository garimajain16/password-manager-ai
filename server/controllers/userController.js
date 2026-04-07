const User = require('../models/User');
const Password = require('../models/Password');
const bcrypt = require('bcryptjs');

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-passwordHash -masterPasswordHash -pin');
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Get password statistics
    const totalPasswords = await Password.countDocuments({ user: req.user._id });
    const compromisedPasswords = await Password.countDocuments({ user: req.user._id, isCompromised: true });
    const weakPasswords = await Password.countDocuments({ user: req.user._id, strength: { $lt: 3 } });
    const favoritePasswords = await Password.countDocuments({ user: req.user._id, isFavorite: true });
    
    // Get category breakdown
    const categoryStats = await Password.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    res.json({
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        settings: user.settings,
        createdAt: user.createdAt,
        lastActivity: user.lastActivity,
        hasMasterPassword: !!user.masterPasswordHash,
        hasPin: !!user.pin
      },
      stats: {
        totalPasswords,
        compromisedPasswords,
        weakPasswords,
        favoritePasswords,
        categoryBreakdown: categoryStats
      }
    });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { username, email } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Check if email is already taken by another user
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email, _id: { $ne: req.user._id } });
      if (existingUser) {
        return res.status(400).json({ error: 'Email already in use' });
      }
      user.email = email;
    }
    
    if (username) user.username = username;
    
    await user.save();
    
    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        email: user.email,
        username: user.username
      }
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

exports.getSettings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('settings');
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    res.json({ settings: user.settings });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { settings } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Merge settings
    user.settings = { ...user.settings, ...settings };
    await user.save();
    
    res.json({ 
      message: 'Settings updated successfully', 
      settings: user.settings 
    });
  } catch (err) {
    console.error('Update settings error:', err);
    res.status(500).json({ error: 'Failed to update settings' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Verify current password
    const validPassword = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!validPassword) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }
    
    // Hash new password
    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    user.passwordHash = newPasswordHash;
    await user.save();
    
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ error: 'Failed to change password' });
  }
};

exports.deleteAccount = async (req, res) => {
  try {
    const { password } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Verify password
    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(400).json({ error: 'Password is incorrect' });
    }
    
    // Delete all user passwords
    await Password.deleteMany({ user: req.user._id });
    
    // Delete user account
    await User.findByIdAndDelete(req.user._id);
    
    res.json({ message: 'Account deleted successfully' });
  } catch (err) {
    console.error('Delete account error:', err);
    res.status(500).json({ error: 'Failed to delete account' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get comprehensive statistics
    const [
      totalPasswords,
      compromisedCount,
      weakPasswordsCount,
      recentlyUpdated,
      categoryStats,
      strengthStats,
      favoriteCount
    ] = await Promise.all([
      Password.countDocuments({ user: userId }),
      Password.countDocuments({ user: userId, isCompromised: true }),
      Password.countDocuments({ user: userId, strength: { $lt: 3 } }),
      Password.find({ user: userId }).sort({ lastUpdated: -1 }).limit(5).select('siteName lastUpdated'),
      Password.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Password.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$strength', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),
      Password.countDocuments({ user: userId, isFavorite: true })
    ]);
    
    res.json({
      totalPasswords,
      compromisedCount,
      weakPasswordsCount,
      favoriteCount,
      recentlyUpdated,
      categoryStats,
      strengthStats,
      securityScore: Math.max(0, Math.min(100, 
        ((totalPasswords - compromisedCount - weakPasswordsCount) / Math.max(1, totalPasswords)) * 100
      ))
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
};