const jwt = require('jsonwebtoken');
const { query } = require('../config/database');

// Middleware per verificare il token JWT
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token di accesso richiesto'
      });
    }

    // Verifica il token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Verifica se l'utente esiste ancora nel database
    const userResult = await query(
      'SELECT id, username, email, role, active FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Utente non trovato'
      });
    }

    const user = userResult.rows[0];

    if (!user.active) {
      return res.status(401).json({
        success: false,
        message: 'Account disattivato'
      });
    }

    // Aggiungi i dati utente alla richiesta
    req.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token scaduto'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token non valido'
      });
    }

    console.error('Errore autenticazione:', error);
    return res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Middleware per verificare i ruoli
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Autenticazione richiesta'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Permessi insufficienti'
      });
    }

    next();
  };
};

// Middleware per admin
const requireAdmin = requireRole(['admin']);

// Middleware per admin e operatori
const requireOperator = requireRole(['admin', 'operator']);

// Middleware per tutti gli utenti autenticati
const requireAuth = authenticateToken;

module.exports = {
  authenticateToken,
  requireRole,
  requireAdmin,
  requireOperator,
  requireAuth
};