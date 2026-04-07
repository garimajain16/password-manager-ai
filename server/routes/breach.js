const express = require('express');
const router = express.Router();
const breachController = require('../controllers/breachController');
const requireAuth = require('../middleware/auth');

router.use(requireAuth);

// Check single password
router.post('/check', breachController.checkBreach);
// Check all user passwords
router.post('/check-all', breachController.checkAllPasswords);
// Get compromised passwords
router.get('/compromised', breachController.getCompromisedPasswords);

module.exports = router; 