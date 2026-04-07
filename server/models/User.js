const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  username: { type: String, required: true },
  passwordHash: { type: String, required: true },
  masterPasswordHash: { type: String },
  pin: { type: String }, // For PIN unlock
  settings: {
    theme: { type: String, default: 'light' },
    autoLockTimeout: { type: Number, default: 600000 }, // 10 minutes in ms
    biometricEnabled: { type: Boolean, default: false },
    defaultPasswordLength: { type: Number, default: 16 },
    defaultPasswordOptions: {
      uppercase: { type: Boolean, default: true },
      lowercase: { type: Boolean, default: true },
      numbers: { type: Boolean, default: true },
      special: { type: Boolean, default: false },
      excludeSimilar: { type: Boolean, default: false }
    }
  },
  lastActivity: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('User', userSchema); 