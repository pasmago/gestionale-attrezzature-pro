const jwt = require('jsonwebtoken');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const { validationResult } = require('express-validator');

class AuthController {
  // Genera access token
  static generateAccessToken(user) {
    const payload = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };
    
    const options = {
      expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
      issuer: process.env.JWT_ISSUER || 'gestionale-attrezzature',
      audience: process.env.JWT_AUDIENCE || 'gestionale-users'
    };
    
    return jwt.sign(payload, process.env.JWT_SECRET, options);
  }

  // Registrazione utente
  static async register(req, res) {
    try {
      // Validazione input
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Dati di input non validi',
          errors: errors.array()
        });
      }

      const { username, email, password, role } = req.body;

      // Verifica se l'utente esiste già
      const existingUserByEmail = await User.findByEmail(email);
      if (existingUserByEmail) {
        return res.status(409).json({
          success: false,
          message: 'Un utente con questa email esiste già'
        });
      }

      const existingUserByUsername = await User.findByUsername(username);
      if (existingUserByUsername) {
        return res.status(409).json({
          success: false,
          message: 'Un utente con questo username esiste già'
        });
      }

      // Crea nuovo utente
      const userData = { username, email, password };
      
      // Solo gli admin possono creare altri admin
      if (role && role === 'admin') {
        if (!req.user || !req.user.isAdmin()) {
          return res.status(403).json({
            success: false,
            message: 'Solo gli amministratori possono creare account admin'
          });
        }
        userData.role = 'admin';
      }

      const newUser = await User.create(userData);

      // Genera tokens
      const accessToken = AuthController.generateAccessToken(newUser);
      const refreshToken = await RefreshToken.create(
        newUser.id,
        req.ip,
        req.get('User-Agent')
      );

      res.status(201).json({
        success: true,
        message: 'Utente registrato con successo',
        data: {
          user: newUser.toJSON(),
          accessToken,
          refreshToken: refreshToken.token
        }
      });

    } catch (error) {
      console.error('Errore durante la registrazione:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server durante la registrazione'
      });
    }
  }

  // Login utente
  static async login(req, res) {
    try {
      // Validazione input
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Dati di input non validi',
          errors: errors.array()
        });
      }

      const { email, password, rememberMe } = req.body;

      // Trova utente
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Credenziali non valide'
        });
      }

      // Verifica password
      const isValidPassword = await user.verifyPassword(password);
      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: 'Credenziali non valide'
        });
      }

      // Aggiorna ultimo login
      await user.updateLastLogin();

      // Genera tokens
      const accessToken = AuthController.generateAccessToken(user);
      const refreshToken = await RefreshToken.create(
        user.id,
        req.ip,
        req.get('User-Agent')
      );

      // Se non è "ricordami", revoca i vecchi token
      if (!rememberMe) {
        await RefreshToken.revokeAllExceptCurrent(user.id, refreshToken.id);
      }

      res.json({
        success: true,
        message: 'Login effettuato con successo',
        data: {
          user: user.toJSON(),
          accessToken,
          refreshToken: refreshToken.token
        }
      });

    } catch (error) {
      console.error('Errore durante il login:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server durante il login'
      });
    }
  }

  // Rinnovo token
  static async refreshToken(req, res) {
    try {
      const { refreshToken: tokenString } = req.body;

      if (!tokenString) {
        return res.status(400).json({
          success: false,
          message: 'Refresh token richiesto'
        });
      }

      // Trova e valida refresh token
      const refreshToken = await RefreshToken.findByToken(tokenString);
      if (!refreshToken || !refreshToken.isValid()) {
        return res.status(401).json({
          success: false,
          message: 'Refresh token non valido o scaduto'
        });
      }

      // Genera nuovo access token
      const user = await User.findById(refreshToken.userId);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Utente non trovato'
        });
      }

      const newAccessToken = AuthController.generateAccessToken(user);

      res.json({
        success: true,
        message: 'Token rinnovato con successo',
        data: {
          accessToken: newAccessToken,
          user: user.toJSON()
        }
      });

    } catch (error) {
      console.error('Errore durante il rinnovo del token:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server durante il rinnovo del token'
      });
    }
  }

  // Logout
  static async logout(req, res) {
    try {
      const { refreshToken: tokenString } = req.body;

      if (tokenString) {
        const refreshToken = await RefreshToken.findByToken(tokenString);
        if (refreshToken) {
          await refreshToken.revoke();
        }
      }

      res.json({
        success: true,
        message: 'Logout effettuato con successo'
      });

    } catch (error) {
      console.error('Errore durante il logout:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server durante il logout'
      });
    }
  }

  // Logout da tutti i dispositivi
  static async logoutAll(req, res) {
    try {
      const userId = req.user.id;
      const revokedCount = await RefreshToken.revokeAllByUserId(userId);

      res.json({
        success: true,
        message: `Logout effettuato da ${revokedCount} dispositivi`,
        data: { revokedTokens: revokedCount }
      });

    } catch (error) {
      console.error('Errore durante il logout globale:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server durante il logout globale'
      });
    }
  }

  // Ottieni informazioni utente corrente
  static async getMe(req, res) {
    try {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Utente non trovato'
        });
      }

      res.json({
        success: true,
        data: { user: user.toJSON() }
      });

    } catch (error) {
      console.error('Errore durante il recupero delle informazioni utente:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Cambia password
  static async changePassword(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Dati di input non validi',
          errors: errors.array()
        });
      }

      const { currentPassword, newPassword } = req.body;
      const user = await User.findById(req.user.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Utente non trovato'
        });
      }

      // Verifica password corrente
      const isValidPassword = await user.verifyPassword(currentPassword);
      if (!isValidPassword) {
        return res.status(400).json({
          success: false,
          message: 'Password corrente non valida'
        });
      }

      // Cambia password
      await user.changePassword(newPassword);

      // Revoca tutti i refresh token per forzare il re-login
      await RefreshToken.revokeAllByUserId(user.id);

      res.json({
        success: true,
        message: 'Password cambiata con successo. Effettua nuovamente il login.'
      });

    } catch (error) {
      console.error('Errore durante il cambio password:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server durante il cambio password'
      });
    }
  }

  // Ottieni sessioni attive
  static async getActiveSessions(req, res) {
    try {
      const sessions = await RefreshToken.getActiveTokensForUser(req.user.id);
      
      res.json({
        success: true,
        data: { sessions }
      });

    } catch (error) {
      console.error('Errore durante il recupero delle sessioni:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Revoca sessione specifica
  static async revokeSession(req, res) {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;

      // Trova il token e verifica che appartenga all'utente
      const refreshToken = await RefreshToken.findById(sessionId);
      if (!refreshToken || refreshToken.userId !== userId) {
        return res.status(404).json({
          success: false,
          message: 'Sessione non trovata'
        });
      }

      await refreshToken.revoke();

      res.json({
        success: true,
        message: 'Sessione revocata con successo'
      });

    } catch (error) {
      console.error('Errore durante la revoca della sessione:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }
}

module.exports = AuthController;