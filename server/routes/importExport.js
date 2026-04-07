const express = require('express');
const router = express.Router();
const importExportController = require('../controllers/importExportController');
const requireAuth = require('../middleware/auth');

router.use(requireAuth);

// Import passwords from CSV or JSON
router.post('/import', importExportController.importPasswords);
// Export passwords to CSV or JSON
router.get('/export', importExportController.exportPasswords);
// Export detailed report
router.get('/export-detailed', importExportController.exportPasswords);
// Get import template
router.get('/template', importExportController.getImportTemplate);

module.exports = router; 