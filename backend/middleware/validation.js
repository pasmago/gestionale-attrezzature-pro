const { body, param } = require('express-validator');

// Validazione per la registrazione
const validateRegister = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username deve essere tra 3 e 30 caratteri')
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Username può contenere solo lettere, numeri, underscore e trattini'),
    
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email non valida')
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage('Email troppo lunga'),
    
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password deve essere tra 8 e 128 caratteri')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&].*$/)
    .withMessage('Password deve contenere almeno: 1 lettera minuscola, 1 maiuscola, 1 numero e 1 carattere speciale'),
    
  body('role')
    .optional()
    .isIn(['admin', 'operator'])
    .withMessage('Ruolo deve essere admin o operator')
];

// Validazione per il login
const validateLogin = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email non valida')
    .normalizeEmail(),
    
  body('password')
    .notEmpty()
    .withMessage('Password richiesta'),
    
  body('rememberMe')
    .optional()
    .isBoolean()
    .withMessage('RememberMe deve essere un booleano')
];

// Validazione per il refresh token
const validateRefreshToken = [
  body('refreshToken')
    .notEmpty()
    .withMessage('Refresh token richiesto')
    .isLength({ min: 64, max: 256 })
    .withMessage('Refresh token non valido')
];

// Validazione per il logout
const validateLogout = [
  body('refreshToken')
    .optional()
    .isLength({ min: 64, max: 256 })
    .withMessage('Refresh token non valido')
];

// Validazione per il cambio password
const validateChangePassword = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Password corrente richiesta'),
    
  body('newPassword')
    .isLength({ min: 8, max: 128 })
    .withMessage('Nuova password deve essere tra 8 e 128 caratteri')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&].*$/)
    .withMessage('Nuova password deve contenere almeno: 1 lettera minuscola, 1 maiuscola, 1 numero e 1 carattere speciale'),
    
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Conferma password non corrisponde');
      }
      return true;
    })
];

// Validazione per aggiornamento profilo utente
const validateUpdateProfile = [
  body('username')
    .optional()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username deve essere tra 3 e 30 caratteri')
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Username può contenere solo lettere, numeri, underscore e trattini'),
    
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Email non valida')
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage('Email troppo lunga')
];

// Validazione per aggiornamento utente (admin)
const validateUpdateUser = [
  param('userId')
    .isInt({ min: 1 })
    .withMessage('ID utente non valido'),
    
  body('username')
    .optional()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username deve essere tra 3 e 30 caratteri')
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Username può contenere solo lettere, numeri, underscore e trattini'),
    
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Email non valida')
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage('Email troppo lunga'),
    
  body('role')
    .optional()
    .isIn(['admin', 'operator'])
    .withMessage('Ruolo deve essere admin o operator'),
    
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive deve essere un booleano')
];

// Validazione per parametri di paginazione
const validatePagination = [
  body('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Numero pagina deve essere un intero positivo'),
    
  body('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limite deve essere tra 1 e 100'),
    
  body('sortBy')
    .optional()
    .isIn(['username', 'email', 'role', 'created_at', 'last_login'])
    .withMessage('Campo di ordinamento non valido'),
    
  body('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Ordine deve essere asc o desc')
];

// Validazione per ricerca utenti
const validateUserSearch = [
  body('search')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Termine di ricerca deve essere tra 1 e 100 caratteri'),
    
  body('role')
    .optional()
    .isIn(['admin', 'operator', 'all'])
    .withMessage('Filtro ruolo non valido'),
    
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('Filtro stato deve essere un booleano')
];

// Validazione per ID sessione
const validateSessionId = [
  param('sessionId')
    .isInt({ min: 1 })
    .withMessage('ID sessione non valido')
];

// Validazione per reset password (se implementato in futuro)
const validateResetPassword = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email non valida')
    .normalizeEmail()
];

// Validazione per conferma reset password
const validateConfirmResetPassword = [
  body('token')
    .notEmpty()
    .withMessage('Token richiesto')
    .isLength({ min: 32, max: 256 })
    .withMessage('Token non valido'),
    
  body('newPassword')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password deve essere tra 8 e 128 caratteri')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&].*$/)
    .withMessage('Password deve contenere almeno: 1 lettera minuscola, 1 maiuscola, 1 numero e 1 carattere speciale'),
    
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Conferma password non corrisponde');
      }
      return true;
    })
];

// Middleware per sanitizzazione generale
const sanitizeInput = (req, res, next) => {
  // Rimuovi campi potenzialmente pericolosi
  const dangerousFields = ['__proto__', 'constructor', 'prototype'];
  
  const sanitizeObject = (obj) => {
    if (typeof obj !== 'object' || obj === null) return obj;
    
    for (const field of dangerousFields) {
      delete obj[field];
    }
    
    for (const key in obj) {
      if (typeof obj[key] === 'object') {
        sanitizeObject(obj[key]);
      }
    }
    
    return obj;
  };
  
  req.body = sanitizeObject(req.body);
  req.query = sanitizeObject(req.query);
  req.params = sanitizeObject(req.params);
  
  next();
};

// Middleware per limitare dimensione del body
const limitBodySize = (maxSize = '10mb') => {
  return (req, res, next) => {
    const contentLength = parseInt(req.get('Content-Length'));
    const maxBytes = typeof maxSize === 'string' ? 
      parseInt(maxSize) * (maxSize.includes('mb') ? 1024 * 1024 : 1024) : 
      maxSize;
    
    if (contentLength > maxBytes) {
      return res.status(413).json({
        success: false,
        message: 'Payload troppo grande'
      });
    }
    
    next();
  };
};

module.exports = {
  validateRegister,
  validateLogin,
  validateRefreshToken,
  validateLogout,
  validateChangePassword,
  validateUpdateProfile,
  validateUpdateUser,
  validatePagination,
  validateUserSearch,
  validateSessionId,
  validateResetPassword,
  validateConfirmResetPassword,
  sanitizeInput,
  limitBodySize
};