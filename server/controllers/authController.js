const User = require('../models/User');
const Session = require('../models/Session');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'jwt_secret';

exports.register = async (req, res) => {
  try {
    const { email, username, password, masterPassword } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    const passwordHash = await bcrypt.hash(password, 10);
    const masterPasswordHash = masterPassword ? await bcrypt.hash(masterPassword, 10) : undefined;
    
    const user = new User({ 
      email, 
      username, 
      passwordHash, 
      masterPasswordHash 
    });
    
    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(400).json({ error: 'Registration failed', details: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    
    // Update last activity
    user.lastActivity = new Date();
    await user.save();
    
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '24h' });
    
    // Create session
    const session = new Session({
      user: user._id,
      token,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    });
    await session.save();
    
    res.json({ 
      token, 
      user: { 
        id: user._id, 
        email: user.email, 
        username: user.username,
        hasMasterPassword: !!user.masterPasswordHash,
        hasPin: !!user.pin,
        settings: user.settings
      } 
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(400).json({ error: 'Login failed' });
  }
};

exports.logout = async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (token) {
      await Session.deleteOne({ token });
    }
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    res.status(400).json({ error: 'Logout failed' });
  }
};

exports.verifyMasterPassword = async (req, res) => {
  try {
    const { masterPassword } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user || !user.masterPasswordHash) {
      return res.status(401).json({ error: 'No master password set' });
    }
    
    const valid = await bcrypt.compare(masterPassword, user.masterPasswordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid master password' });
    
    // Update last activity
    user.lastActivity = new Date();
    await user.save();
    
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Verification failed' });
  }
};

exports.setMasterPassword = async (req, res) => {
  try {
    const { masterPassword } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const masterPasswordHash = await bcrypt.hash(masterPassword, 10);
    user.masterPasswordHash = masterPasswordHash;
    await user.save();
    
    res.json({ message: 'Master password set successfully' });
  } catch (err) {
    res.status(400).json({ error: 'Failed to set master password' });
  }
};

exports.setPin = async (req, res) => {
  try {
    const { pin } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const pinHash = await bcrypt.hash(pin, 10);
    user.pin = pinHash;
    await user.save();
    
    res.json({ message: 'PIN set successfully' });
  } catch (err) {
    res.status(400).json({ error: 'Failed to set PIN' });
  }
};

exports.verifyPin = async (req, res) => {
  try {
    const { pin } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user || !user.pin) {
      return res.status(401).json({ error: 'No PIN set' });
    }
    
    const valid = await bcrypt.compare(pin, user.pin);
    if (!valid) return res.status(401).json({ error: 'Invalid PIN' });
    
    // Update last activity
    user.lastActivity = new Date();
    await user.save();
    
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'PIN verification failed' });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { settings } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    user.settings = { ...user.settings, ...settings };
    await user.save();
    
    res.json({ message: 'Settings updated successfully', settings: user.settings });
  } catch (err) {
    res.status(400).json({ error: 'Failed to update settings' });
  }
};

exports.checkSession = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Check if session is still valid based on auto-lock timeout
    const timeSinceLastActivity = Date.now() - user.lastActivity.getTime();
    const autoLockTimeout = user.settings.autoLockTimeout || 600000; // 10 minutes default
    
    if (timeSinceLastActivity > autoLockTimeout) {
      return res.status(401).json({ error: 'Session expired due to inactivity' });
    }
    
    // Update last activity
    user.lastActivity = new Date();
    await user.save();
    
    res.json({ 
      valid: true, 
      user: { 
        id: user._id, 
        email: user.email, 
        username: user.username,
        hasMasterPassword: !!user.masterPasswordHash,
        hasPin: !!user.pin,
        settings: user.settings
      } 
    });
  } catch (err) {
    res.status(400).json({ error: 'Session check failed' });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Check if user exists
    const user = await User.findOne({ email });
    
    // For security reasons, always return success even if user doesn't exist
    // This prevents email enumeration attacks
    
    if (user) {
      // In a real application, you would:
      // 1. Generate a secure reset token
      // 2. Store it in the database with expiration
      // 3. Send an email with the reset link
      
      // For demo purposes, we'll just log the reset request
      console.log(`Password reset requested for: ${email}`);
      
      // You could integrate with email services like:
      // - SendGrid
      // - Mailgun  
      // - AWS SES
      // - Nodemailer with SMTP
      
      // Example reset token generation (commented out for demo):
      // const resetToken = crypto.randomBytes(32).toString('hex');
      // const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour
      // user.resetToken = resetToken;
      // user.resetTokenExpiry = resetTokenExpiry;
      // await user.save();
      
      // Example email sending (commented out for demo):
      // await sendResetEmail(email, resetToken);
    }
    
    // Always return success for security
    res.json({ 
      message: 'If an account with this email exists, you will receive password reset instructions.',
      success: true 
    });
    
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Failed to process password reset request' });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    
    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }

    // In a real application, you would:
    // 1. Find user by reset token
    // 2. Check if token is not expired
    // 3. Hash the new password
    // 4. Update user's password
    // 5. Clear the reset token
    
    // For demo purposes:
    res.json({ 
      message: 'Password reset functionality would be implemented here',
      success: true 
    });
    
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Failed to reset password' });
  }
}; 