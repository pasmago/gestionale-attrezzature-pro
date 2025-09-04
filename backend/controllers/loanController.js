const Loan = require('../models/Loan');
const Equipment = require('../models/Equipment');
const { validationResult } = require('express-validator');

class LoanController {
  // Ottieni tutti i prestiti con filtri e paginazione
  static async getAllLoans(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Dati di input non validi',
          errors: errors.array()
        });
      }

      const {
        page = 1,
        limit = 10,
        status = '',
        borrower = '',
        department = '',
        equipment_id = '',
        overdue = false,
        date_from = '',
        date_to = '',
        sortBy = 'loan_date',
        sortOrder = 'DESC'
      } = req.query;

      const filters = {
        status: status.trim(),
        borrower: borrower.trim(),
        department: department.trim(),
        equipment_id: equipment_id ? parseInt(equipment_id) : null,
        overdue: overdue === 'true',
        date_from: date_from || null,
        date_to: date_to || null
      };

      // Rimuovi filtri vuoti
      Object.keys(filters).forEach(key => {
        if (filters[key] === '' || filters[key] === null) {
          delete filters[key];
        }
      });

      const loans = await Loan.findAll({
        page: parseInt(page),
        limit: parseInt(limit),
        filters,
        sortBy,
        sortOrder: sortOrder.toUpperCase()
      });

      const total = await Loan.count(filters);
      const totalPages = Math.ceil(total / limit);

      res.json({
        success: true,
        data: {
          loans,
          pagination: {
            currentPage: parseInt(page),
            totalPages,
            totalItems: total,
            itemsPerPage: parseInt(limit),
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
          }
        }
      });
    } catch (error) {
      console.error('Errore nel recupero dei prestiti:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Ottieni un singolo prestito per ID
  static async getLoanById(req, res) {
    try {
      const { id } = req.params;
      
      const loan = await Loan.findById(id);
      if (!loan) {
        return res.status(404).json({
          success: false,
          message: 'Prestito non trovato'
        });
      }

      res.json({
        success: true,
        data: loan
      });
    } catch (error) {
      console.error('Errore nel recupero del prestito:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Crea un nuovo prestito
  static async createLoan(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Dati di input non validi',
          errors: errors.array()
        });
      }

      const loanData = {
        ...req.body,
        created_by: req.user.id
      };

      // Verifica che l'attrezzatura esista e sia disponibile
      const equipment = await Equipment.findById(loanData.equipment_id);
      if (!equipment) {
        return res.status(404).json({
          success: false,
          message: 'Attrezzatura non trovata'
        });
      }

      if (equipment.status !== 'disponibile') {
        return res.status(400).json({
          success: false,
          message: `Attrezzatura non disponibile. Stato attuale: ${equipment.status}`
        });
      }

      const loan = await Loan.create(loanData);

      res.status(201).json({
        success: true,
        message: 'Prestito creato con successo',
        data: loan
      });
    } catch (error) {
      console.error('Errore nella creazione del prestito:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Restituisci attrezzatura
  static async returnEquipment(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Dati di input non validi',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const returnData = {
        ...req.body,
        returned_by: req.user.id
      };

      const loan = await Loan.findById(id);
      if (!loan) {
        return res.status(404).json({
          success: false,
          message: 'Prestito non trovato'
        });
      }

      if (loan.status !== 'attivo') {
        return res.status(400).json({
          success: false,
          message: 'Il prestito non è attivo'
        });
      }

      const updatedLoan = await loan.returnEquipment(returnData);

      res.json({
        success: true,
        message: 'Attrezzatura restituita con successo',
        data: updatedLoan
      });
    } catch (error) {
      console.error('Errore nella restituzione dell\'attrezzatura:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Estendi prestito
  static async extendLoan(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Dati di input non validi',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const extensionData = {
        ...req.body,
        extended_by: req.user.id
      };

      const loan = await Loan.findById(id);
      if (!loan) {
        return res.status(404).json({
          success: false,
          message: 'Prestito non trovato'
        });
      }

      if (loan.status !== 'attivo') {
        return res.status(400).json({
          success: false,
          message: 'Il prestito non è attivo'
        });
      }

      const updatedLoan = await loan.extend(extensionData);

      res.json({
        success: true,
        message: 'Prestito esteso con successo',
        data: updatedLoan
      });
    } catch (error) {
      console.error('Errore nell\'estensione del prestito:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Ottieni prestiti in scadenza
  static async getExpiringSoon(req, res) {
    try {
      const { days = 3 } = req.query;
      
      const loans = await Loan.getExpiringSoon(parseInt(days));

      res.json({
        success: true,
        data: loans
      });
    } catch (error) {
      console.error('Errore nel recupero dei prestiti in scadenza:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Ottieni prestiti scaduti
  static async getOverdueLoans(req, res) {
    try {
      const loans = await Loan.getOverdue();

      res.json({
        success: true,
        data: loans
      });
    } catch (error) {
      console.error('Errore nel recupero dei prestiti scaduti:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Ottieni statistiche dei prestiti
  static async getLoanStats(req, res) {
    try {
      const stats = await Loan.getStats();

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Errore nel recupero delle statistiche dei prestiti:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Ottieni prestiti per attrezzatura
  static async getLoansByEquipment(req, res) {
    try {
      const { equipmentId } = req.params;
      const { page = 1, limit = 10 } = req.query;

      const equipment = await Equipment.findById(equipmentId);
      if (!equipment) {
        return res.status(404).json({
          success: false,
          message: 'Attrezzatura non trovata'
        });
      }

      const filters = { equipment_id: parseInt(equipmentId) };
      const loans = await Loan.findAll({
        page: parseInt(page),
        limit: parseInt(limit),
        filters,
        sortBy: 'loan_date',
        sortOrder: 'DESC'
      });

      const total = await Loan.count(filters);
      const totalPages = Math.ceil(total / limit);

      res.json({
        success: true,
        data: {
          equipment: {
            id: equipment.id,
            name: equipment.name,
            qr_code: equipment.qr_code
          },
          loans,
          pagination: {
            currentPage: parseInt(page),
            totalPages,
            totalItems: total,
            itemsPerPage: parseInt(limit)
          }
        }
      });
    } catch (error) {
      console.error('Errore nel recupero dei prestiti per attrezzatura:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Dashboard prestiti
  static async getDashboard(req, res) {
    try {
      const [stats, expiringSoon, overdue] = await Promise.all([
        Loan.getStats(),
        Loan.getExpiringSoon(3),
        Loan.getOverdue()
      ]);

      res.json({
        success: true,
        data: {
          stats,
          expiringSoon,
          overdue,
          alerts: {
            overdueCount: overdue.length,
            expiringSoonCount: expiringSoon.length
          }
        }
      });
    } catch (error) {
      console.error('Errore nel recupero della dashboard prestiti:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
}

module.exports = LoanController;