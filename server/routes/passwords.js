const express = require('express');
const router = express.Router();
const passwordController = require('../controllers/passwordController');
const requireAuth = require('../middleware/auth');

router.use(requireAuth);

// GET / - Get all passwords (with search, filter, sort)
router.get('/', passwordController.getAll);
// GET /categories - Get all categories
router.get('/categories', passwordController.getCategories);
// GET /:id - Get one password
router.get('/:id', passwordController.getOne);
// POST / - Create password
router.post('/', passwordController.create);
// PUT /:id - Update password
router.put('/:id', passwordController.update);
// PUT /:id/favorite - Toggle favorite status
router.put('/:id/favorite', passwordController.toggleFavorite);
// DELETE /:id - Delete password
router.delete('/:id', passwordController.remove);
// DELETE /bulk - Bulk delete passwords
router.delete('/bulk', passwordController.bulkDelete);

module.exports = router; 