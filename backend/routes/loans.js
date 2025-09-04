const express = require('express');
const router = express.Router();
const LoanController = require('../controllers/loanController');
const { authenticateToken, requireRole } = require('../middleware/auth');
const {
  validatePagination,
  validateId,
  validateLoanCreation,
  validateLoanReturn,
  validateLoanExtension,
  handleValidationErrors
} = require('../middleware/validation');

// Middleware di autenticazione per tutte le route
router.use(authenticateToken);

// GET /api/loans - Ottieni tutti i prestiti con filtri e paginazione
router.get('/',
  validatePagination,
  handleValidationErrors,
  LoanController.getAllLoans
);

// GET /api/loans/stats - Ottieni statistiche dei prestiti
router.get('/stats',
  requireRole(['admin', 'manager']),
  LoanController.getLoanStats
);

// GET /api/loans/dashboard - Dashboard prestiti
router.get('/dashboard',
  requireRole(['admin', 'manager']),
  LoanController.getDashboard
);

// GET /api/loans/expiring - Ottieni prestiti in scadenza
router.get('/expiring',
  LoanController.getExpiringSoon
);

// GET /api/loans/overdue - Ottieni prestiti scaduti
router.get('/overdue',
  LoanController.getOverdueLoans
);

// GET /api/loans/equipment/:equipmentId - Ottieni prestiti per attrezzatura
router.get('/equipment/:equipmentId',
  validateId,
  validatePagination,
  handleValidationErrors,
  LoanController.getLoansByEquipment
);

// GET /api/loans/:id - Ottieni un singolo prestito
router.get('/:id',
  validateId,
  handleValidationErrors,
  LoanController.getLoanById
);

// POST /api/loans - Crea un nuovo prestito
router.post('/',
  requireRole(['admin', 'manager', 'operator']),
  validateLoanCreation,
  handleValidationErrors,
  LoanController.createLoan
);

// PUT /api/loans/:id/return - Restituisci attrezzatura
router.put('/:id/return',
  requireRole(['admin', 'manager', 'operator']),
  validateId,
  validateLoanReturn,
  handleValidationErrors,
  LoanController.returnEquipment
);

// PUT /api/loans/:id/extend - Estendi prestito
router.put('/:id/extend',
  requireRole(['admin', 'manager']),
  validateId,
  validateLoanExtension,
  handleValidationErrors,
  LoanController.extendLoan
);

module.exports = router;