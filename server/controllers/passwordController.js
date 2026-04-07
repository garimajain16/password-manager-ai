const Password = require('../models/Password');
const CryptoJS = require('crypto-js');

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'default_key';

function encrypt(text) {
  return CryptoJS.AES.encrypt(text, ENCRYPTION_KEY).toString();
}

function decrypt(cipher) {
  try {
    return CryptoJS.AES.decrypt(cipher, ENCRYPTION_KEY).toString(CryptoJS.enc.Utf8);
  } catch {
    return '';
  }
}

function calculatePasswordStrength(password) {
  let score = 0;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

exports.getAll = async (req, res) => {
  try {
    const { search, category, sortBy = 'lastUpdated', sortOrder = 'desc', favorites } = req.query;
    const query = { user: req.user._id };
    
    // Search functionality
    if (search) {
      query.$or = [
        { siteName: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Category filter
    if (category && category !== 'All') {
      query.category = category;
    }
    
    // Favorites filter
    if (favorites === 'true') {
      query.isFavorite = true;
    }
    
    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    const passwords = await Password.find(query).sort(sortOptions);
    const result = passwords.map(p => ({
      ...p.toObject(),
      password: decrypt(p.password),
    }));
    
    res.json(result);
  } catch (err) {
    console.error('Get passwords error:', err);
    res.status(500).json({ error: 'Failed to fetch passwords' });
  }
};

exports.getOne = async (req, res) => {
  try {
    const p = await Password.findOne({ _id: req.params.id, user: req.user._id });
    if (!p) return res.status(404).json({ error: 'Not found' });
    res.json({ ...p.toObject(), password: decrypt(p.password) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch password' });
  }
};

exports.create = async (req, res) => {
  try {
    const { 
      siteName, 
      url, 
      username, 
      email, 
      password, 
      notes, 
      category = 'Personal',
      tags = [],
      isFavorite = false
    } = req.body;
    
    const encrypted = encrypt(password);
    const strength = calculatePasswordStrength(password);
    
    const entry = new Password({
      user: req.user._id,
      siteName,
      url,
      username,
      email,
      password: encrypted,
      notes,
      category,
      tags,
      isFavorite,
      strength
    });
    
    await entry.save();
    res.status(201).json({ ...entry.toObject(), password });
  } catch (err) {
    console.error('Create password error:', err);
    res.status(500).json({ error: 'Failed to create password' });
  }
};

exports.update = async (req, res) => {
  try {
    const { 
      siteName, 
      url, 
      username, 
      email, 
      password, 
      notes, 
      category,
      tags,
      isFavorite
    } = req.body;
    
    const encrypted = encrypt(password);
    const strength = calculatePasswordStrength(password);
    
    const entry = await Password.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { 
        siteName, 
        url, 
        username, 
        email, 
        password: encrypted, 
        notes, 
        category,
        tags,
        isFavorite,
        strength,
        lastUpdated: new Date() 
      },
      { new: true }
    );
    
    if (!entry) return res.status(404).json({ error: 'Not found' });
    res.json({ ...entry.toObject(), password });
  } catch (err) {
    console.error('Update password error:', err);
    res.status(500).json({ error: 'Failed to update password' });
  }
};

exports.remove = async (req, res) => {
  try {
    const entry = await Password.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!entry) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete password' });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await Password.distinct('category', { user: req.user._id });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

exports.toggleFavorite = async (req, res) => {
  try {
    const entry = await Password.findOne({ _id: req.params.id, user: req.user._id });
    if (!entry) return res.status(404).json({ error: 'Not found' });
    
    entry.isFavorite = !entry.isFavorite;
    await entry.save();
    
    res.json({ ...entry.toObject(), password: decrypt(entry.password) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle favorite' });
  }
};

exports.bulkDelete = async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'Invalid IDs provided' });
    }
    
    const result = await Password.deleteMany({ 
      _id: { $in: ids }, 
      user: req.user._id 
    });
    
    res.json({ deletedCount: result.deletedCount });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete passwords' });
  }
}; 