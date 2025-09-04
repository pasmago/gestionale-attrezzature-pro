const express = require('express');
const router = express.Router();
const EquipmentController = require('../controllers/equipmentController');
const { authenticateToken, requireRole } = require('../middleware/auth');
const {
  validateEquipmentCreation,
  validateEquipmentUpdate,
  validateStatusChange,
  validatePagination,
  validateEquipmentSearch,
  validateId,
  handleValidationErrors
} = require('../middleware/validation');

// Middleware di autenticazione per tutte le route
router.use(authenticateToken);

// GET /api/equipment - Ottieni tutte le attrezzature con filtri e paginazione
router.get('/',
  validatePagination,
  handleValidationErrors,
  EquipmentController.getAllEquipment
);

// GET /api/equipment/stats - Ottieni statistiche delle attrezzature
router.get('/stats',
  requireRole(['admin', 'operator']),
  EquipmentController.getEquipmentStats
);

// POST /api/equipment/search - Ricerca avanzata attrezzature
router.post('/search',
  validateEquipmentSearch,
  handleValidationErrors,
  EquipmentController.searchEquipment
);

// GET /api/equipment/qr/:qrCode - Ottieni attrezzatura per QR code
router.get('/qr/:qrCode',
  EquipmentController.getEquipmentByQR
);

// GET /api/equipment/:id - Ottieni una singola attrezzatura
router.get('/:id',
  validateId,
  handleValidationErrors,
  EquipmentController.getEquipmentById
);

// GET /api/equipment/:id/history - Ottieni storico di un'attrezzatura
router.get('/:id/history',
  validateId,
  validatePagination,
  handleValidationErrors,
  EquipmentController.getEquipmentHistory
);

// GET /api/equipment/:id/qr - Genera QR code per un'attrezzatura
router.get('/:id/qr',
  validateId,
  handleValidationErrors,
  EquipmentController.generateQRCode
);

// POST /api/equipment - Crea una nuova attrezzatura
router.post('/',
  requireRole(['admin', 'operator']),
  validateEquipmentCreation,
  handleValidationErrors,
  EquipmentController.createEquipment
);

// PUT /api/equipment/:id - Aggiorna un'attrezzatura
router.put('/:id',
  requireRole(['admin', 'operator']),
  validateId,
  validateEquipmentUpdate,
  handleValidationErrors,
  EquipmentController.updateEquipment
);

// PATCH /api/equipment/:id/status - Cambia lo stato di un'attrezzatura
router.patch('/:id/status',
  requireRole(['admin', 'operator']),
  validateId,
  validateStatusChange,
  handleValidationErrors,
  EquipmentController.changeEquipmentStatus
);

// DELETE /api/equipment/:id - Elimina un'attrezzatura (soft delete)
router.delete('/:id',
  requireRole(['admin']),
  validateId,
  handleValidationErrors,
  EquipmentController.deleteEquipment
);

module.exports = router;