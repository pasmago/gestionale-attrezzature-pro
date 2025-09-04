const Equipment = require('../models/Equipment');
const { validationResult } = require('express-validator');
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs').promises;

class EquipmentController {
  // Ottieni tutte le attrezzature con filtri e paginazione
  static async getAllEquipment(req, res) {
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
        search = '',
        category = '',
        status = '',
        location = '',
        sortBy = 'created_at',
        sortOrder = 'DESC'
      } = req.query;

      const filters = {
        search: search.trim(),
        category: category.trim(),
        status: status.trim(),
        location: location.trim()
      };

      const equipment = await Equipment.findAll({
        page: parseInt(page),
        limit: parseInt(limit),
        filters,
        sortBy,
        sortOrder: sortOrder.toUpperCase()
      });

      const total = await Equipment.count(filters);
      const totalPages = Math.ceil(total / limit);

      res.json({
        success: true,
        data: {
          equipment,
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
      console.error('Errore nel recupero delle attrezzature:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Ottieni una singola attrezzatura per ID
  static async getEquipmentById(req, res) {
    try {
      const { id } = req.params;
      
      const equipment = await Equipment.findById(id);
      if (!equipment) {
        return res.status(404).json({
          success: false,
          message: 'Attrezzatura non trovata'
        });
      }

      // Ottieni anche lo storico prestiti e manutenzioni
      const history = await equipment.getHistory();

      res.json({
        success: true,
        data: {
          equipment,
          history
        }
      });
    } catch (error) {
      console.error('Errore nel recupero dell\'attrezzatura:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Ottieni attrezzatura per QR code
  static async getEquipmentByQR(req, res) {
    try {
      const { qrCode } = req.params;
      
      const equipment = await Equipment.findByQRCode(qrCode);
      if (!equipment) {
        return res.status(404).json({
          success: false,
          message: 'Attrezzatura non trovata con questo QR code'
        });
      }

      res.json({
        success: true,
        data: equipment
      });
    } catch (error) {
      console.error('Errore nel recupero dell\'attrezzatura per QR:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Crea una nuova attrezzatura
  static async createEquipment(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Dati di input non validi',
          errors: errors.array()
        });
      }

      const equipmentData = {
        ...req.body,
        created_by: req.user.id
      };

      // Verifica che il numero seriale sia unico
      if (equipmentData.serial_number) {
        const existing = await Equipment.findBySerialNumber(equipmentData.serial_number);
        if (existing) {
          return res.status(409).json({
            success: false,
            message: 'Numero seriale già esistente'
          });
        }
      }

      const equipment = await Equipment.create(equipmentData);

      res.status(201).json({
        success: true,
        message: 'Attrezzatura creata con successo',
        data: equipment
      });
    } catch (error) {
      console.error('Errore nella creazione dell\'attrezzatura:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Aggiorna un'attrezzatura
  static async updateEquipment(req, res) {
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
      const updateData = {
        ...req.body,
        updated_by: req.user.id
      };

      const equipment = await Equipment.findById(id);
      if (!equipment) {
        return res.status(404).json({
          success: false,
          message: 'Attrezzatura non trovata'
        });
      }

      // Verifica che il numero seriale sia unico (se modificato)
      if (updateData.serial_number && updateData.serial_number !== equipment.serial_number) {
        const existing = await Equipment.findBySerialNumber(updateData.serial_number);
        if (existing) {
          return res.status(409).json({
            success: false,
            message: 'Numero seriale già esistente'
          });
        }
      }

      const updatedEquipment = await equipment.update(updateData);

      res.json({
        success: true,
        message: 'Attrezzatura aggiornata con successo',
        data: updatedEquipment
      });
    } catch (error) {
      console.error('Errore nell\'aggiornamento dell\'attrezzatura:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Cambia lo stato di un'attrezzatura
  static async changeEquipmentStatus(req, res) {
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
      const { status, notes } = req.body;

      const equipment = await Equipment.findById(id);
      if (!equipment) {
        return res.status(404).json({
          success: false,
          message: 'Attrezzatura non trovata'
        });
      }

      const updatedEquipment = await equipment.changeStatus(status, req.user.id, notes);

      res.json({
        success: true,
        message: `Stato dell'attrezzatura cambiato in: ${status}`,
        data: updatedEquipment
      });
    } catch (error) {
      console.error('Errore nel cambio stato dell\'attrezzatura:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Elimina un'attrezzatura (soft delete)
  static async deleteEquipment(req, res) {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      const equipment = await Equipment.findById(id);
      if (!equipment) {
        return res.status(404).json({
          success: false,
          message: 'Attrezzatura non trovata'
        });
      }

      // Verifica che l'attrezzatura non sia in prestito
      if (equipment.status === 'in_prestito') {
        return res.status(400).json({
          success: false,
          message: 'Impossibile eliminare un\'attrezzatura in prestito'
        });
      }

      await equipment.softDelete(req.user.id, reason);

      res.json({
        success: true,
        message: 'Attrezzatura eliminata con successo'
      });
    } catch (error) {
      console.error('Errore nell\'eliminazione dell\'attrezzatura:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Genera QR code per un'attrezzatura
  static async generateQRCode(req, res) {
    try {
      const { id } = req.params;
      const { format = 'png', size = 200 } = req.query;

      const equipment = await Equipment.findById(id);
      if (!equipment) {
        return res.status(404).json({
          success: false,
          message: 'Attrezzatura non trovata'
        });
      }

      const qrData = {
        id: equipment.id,
        qr_code: equipment.qr_code,
        name: equipment.name,
        serial_number: equipment.serial_number
      };

      const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(qrData), {
        width: parseInt(size),
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      if (format === 'json') {
        res.json({
          success: true,
          data: {
            qrCode: qrCodeDataURL,
            equipment: qrData
          }
        });
      } else {
        // Restituisci l'immagine direttamente
        const base64Data = qrCodeDataURL.replace(/^data:image\/png;base64,/, '');
        const buffer = Buffer.from(base64Data, 'base64');
        
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Content-Disposition', `attachment; filename="qr-${equipment.qr_code}.png"`);
        res.send(buffer);
      }
    } catch (error) {
      console.error('Errore nella generazione del QR code:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Ottieni statistiche delle attrezzature
  static async getEquipmentStats(req, res) {
    try {
      const stats = await Equipment.getStats();

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Errore nel recupero delle statistiche:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Ottieni storico di un'attrezzatura
  static async getEquipmentHistory(req, res) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const equipment = await Equipment.findById(id);
      if (!equipment) {
        return res.status(404).json({
          success: false,
          message: 'Attrezzatura non trovata'
        });
      }

      const history = await equipment.getHistory({
        page: parseInt(page),
        limit: parseInt(limit)
      });

      res.json({
        success: true,
        data: history
      });
    } catch (error) {
      console.error('Errore nel recupero dello storico:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Ricerca avanzata attrezzature
  static async searchEquipment(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Parametri di ricerca non validi',
          errors: errors.array()
        });
      }

      const {
        query,
        filters = {},
        page = 1,
        limit = 10,
        sortBy = 'relevance'
      } = req.body;

      const results = await Equipment.search({
        query: query.trim(),
        filters,
        page: parseInt(page),
        limit: parseInt(limit),
        sortBy
      });

      res.json({
        success: true,
        data: results
      });
    } catch (error) {
      console.error('Errore nella ricerca delle attrezzature:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
}

module.exports = EquipmentController;