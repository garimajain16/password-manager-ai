const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const requireAuth = require('../middleware/auth');

router.use(requireAuth);

// Profile management
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);

// Settings management
router.get('/settings', userController.getSettings);
router.put('/settings', userController.updateSettings);

// Password management
router.post('/change-password', userController.changePassword);

// Dashboard statistics
router.get('/dashboard-stats', userController.getDashboardStats);

// Account deletion
router.delete('/account', userController.deleteAccount);

module.exports = router; 