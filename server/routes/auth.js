const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Middleware for protected routes
const requireAuth = require('../middleware/auth');

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// Protected routes
router.post('/logout', requireAuth, authController.logout);
router.post('/master-password/verify', requireAuth, authController.verifyMasterPassword);
router.post('/master-password/set', requireAuth, authController.setMasterPassword);
router.post('/pin/set', requireAuth, authController.setPin);
router.post('/pin/verify', requireAuth, authController.verifyPin);
router.put('/settings', requireAuth, authController.updateSettings);
router.get('/session', requireAuth, authController.checkSession);

module.exports = router; 