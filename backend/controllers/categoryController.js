const Category = require('../models/Category');
const { validationResult } = require('express-validator');

class CategoryController {
  // Ottieni tutte le categorie
  static async getAllCategories(req, res) {
    try {
      const { includeInactive = false } = req.query;
      
      const categories = await Category.findAll(includeInactive === 'true');

      res.json({
        success: true,
        data: categories
      });
    } catch (error) {
      console.error('Errore nel recupero delle categorie:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Ottieni una singola categoria per ID
  static async getCategoryById(req, res) {
    try {
      const { id } = req.params;
      
      const category = await Category.findById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Categoria non trovata'
        });
      }

      res.json({
        success: true,
        data: category
      });
    } catch (error) {
      console.error('Errore nel recupero della categoria:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Crea una nuova categoria
  static async createCategory(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Dati di input non validi',
          errors: errors.array()
        });
      }

      const categoryData = {
        ...req.body,
        created_by: req.user.id
      };

      // Verifica che il nome non esista già
      const existingCategory = await Category.findByName(categoryData.name);
      if (existingCategory) {
        return res.status(409).json({
          success: false,
          message: 'Una categoria con questo nome esiste già'
        });
      }

      const category = await Category.create(categoryData);

      res.status(201).json({
        success: true,
        message: 'Categoria creata con successo',
        data: category
      });
    } catch (error) {
      console.error('Errore nella creazione della categoria:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Aggiorna una categoria
  static async updateCategory(req, res) {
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

      const category = await Category.findById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Categoria non trovata'
        });
      }

      // Verifica che il nome non esista già (se cambiato)
      if (updateData.name && updateData.name !== category.name) {
        const existingCategory = await Category.findByName(updateData.name);
        if (existingCategory && existingCategory.id !== category.id) {
          return res.status(409).json({
            success: false,
            message: 'Una categoria con questo nome esiste già'
          });
        }
      }

      const updatedCategory = await category.update(updateData);

      res.json({
        success: true,
        message: 'Categoria aggiornata con successo',
        data: updatedCategory
      });
    } catch (error) {
      console.error('Errore nell\'aggiornamento della categoria:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Disattiva una categoria (soft delete)
  static async deactivateCategory(req, res) {
    try {
      const { id } = req.params;
      
      const category = await Category.findById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Categoria non trovata'
        });
      }

      if (!category.is_active) {
        return res.status(400).json({
          success: false,
          message: 'La categoria è già disattivata'
        });
      }

      try {
        await category.deactivate(req.user.id);
        
        res.json({
          success: true,
          message: 'Categoria disattivata con successo'
        });
      } catch (error) {
        if (error.message.includes('attrezzature attive')) {
          return res.status(400).json({
            success: false,
            message: error.message
          });
        }
        throw error;
      }
    } catch (error) {
      console.error('Errore nella disattivazione della categoria:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Riattiva una categoria
  static async reactivateCategory(req, res) {
    try {
      const { id } = req.params;
      
      const category = await Category.findById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Categoria non trovata'
        });
      }

      if (category.is_active) {
        return res.status(400).json({
          success: false,
          message: 'La categoria è già attiva'
        });
      }

      await category.reactivate(req.user.id);

      res.json({
        success: true,
        message: 'Categoria riattivata con successo'
      });
    } catch (error) {
      console.error('Errore nella riattivazione della categoria:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Ottieni statistiche delle categorie
  static async getCategoryStats(req, res) {
    try {
      const stats = await Category.getStats();

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Errore nel recupero delle statistiche delle categorie:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Ottieni attrezzature per categoria
  static async getEquipmentByCategory(req, res) {
    try {
      const { id } = req.params;
      const { 
        page = 1, 
        limit = 10, 
        status = '', 
        sortBy = 'name', 
        sortOrder = 'ASC' 
      } = req.query;

      const category = await Category.findById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Categoria non trovata'
        });
      }

      const filters = {
        status: status.trim() || undefined
      };

      // Rimuovi filtri vuoti
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined || filters[key] === '') {
          delete filters[key];
        }
      });

      const equipment = await category.getEquipment({
        page: parseInt(page),
        limit: parseInt(limit),
        filters,
        sortBy,
        sortOrder: sortOrder.toUpperCase()
      });

      res.json({
        success: true,
        data: {
          category: {
            id: category.id,
            name: category.name,
            description: category.description
          },
          equipment: equipment.items,
          pagination: equipment.pagination
        }
      });
    } catch (error) {
      console.error('Errore nel recupero delle attrezzature per categoria:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Dashboard categorie
  static async getDashboard(req, res) {
    try {
      const [stats, categories] = await Promise.all([
        Category.getStats(),
        Category.findAll(false) // Solo categorie attive
      ]);

      // Aggiungi conteggio attrezzature per ogni categoria
      const categoriesWithCounts = await Promise.all(
        categories.map(async (category) => {
          const equipmentStats = await category.getEquipmentStats();
          return {
            ...category.toJSON(),
            equipmentCount: equipmentStats.total,
            availableCount: equipmentStats.available,
            inUseCount: equipmentStats.inUse
          };
        })
      );

      res.json({
        success: true,
        data: {
          stats,
          categories: categoriesWithCounts
        }
      });
    } catch (error) {
      console.error('Errore nel recupero della dashboard categorie:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
}

module.exports = CategoryController;