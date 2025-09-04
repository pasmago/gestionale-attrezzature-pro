const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/categoryController');
const { authenticateToken, requireRole } = require('../middleware/auth');
const {
  validatePagination,
  validateId,
  validateCategoryCreation,
  validateCategoryUpdate,
  handleValidationErrors
} = require('../middleware/validation');

// Middleware di autenticazione per tutte le route
router.use(authenticateToken);

// GET /api/categories - Ottieni tutte le categorie
router.get('/',
  CategoryController.getAllCategories
);

// GET /api/categories/stats - Ottieni statistiche delle categorie
router.get('/stats',
  requireRole(['admin', 'manager']),
  CategoryController.getCategoryStats
);

// GET /api/categories/dashboard - Dashboard categorie
router.get('/dashboard',
  requireRole(['admin', 'manager']),
  CategoryController.getDashboard
);

// GET /api/categories/:id - Ottieni una singola categoria
router.get('/:id',
  validateId,
  handleValidationErrors,
  CategoryController.getCategoryById
);

// GET /api/categories/:id/equipment - Ottieni attrezzature per categoria
router.get('/:id/equipment',
  validateId,
  validatePagination,
  handleValidationErrors,
  CategoryController.getEquipmentByCategory
);

// POST /api/categories - Crea una nuova categoria
router.post('/',
  requireRole(['admin', 'manager']),
  validateCategoryCreation,
  handleValidationErrors,
  CategoryController.createCategory
);

// PUT /api/categories/:id - Aggiorna una categoria
router.put('/:id',
  requireRole(['admin', 'manager']),
  validateId,
  validateCategoryUpdate,
  handleValidationErrors,
  CategoryController.updateCategory
);

// PUT /api/categories/:id/deactivate - Disattiva una categoria
router.put('/:id/deactivate',
  requireRole(['admin']),
  validateId,
  handleValidationErrors,
  CategoryController.deactivateCategory
);

// PUT /api/categories/:id/reactivate - Riattiva una categoria
router.put('/:id/reactivate',
  requireRole(['admin']),
  validateId,
  handleValidationErrors,
  CategoryController.reactivateCategory
);

module.exports = router;