const db = require('../config/database');

class Category {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.description = data.description;
    this.color = data.color;
    this.icon = data.icon;
    this.is_active = data.is_active;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
    this.created_by = data.created_by;
    this.updated_by = data.updated_by;
  }

  // Trova tutte le categorie attive
  static async findAll(options = {}) {
    try {
      const {
        includeInactive = false,
        sortBy = 'name',
        sortOrder = 'ASC'
      } = options;

      let query = `
        SELECT c.*, 
               u1.username as created_by_username,
               u2.username as updated_by_username,
               COUNT(e.id) as equipment_count
        FROM categories c
        LEFT JOIN users u1 ON c.created_by = u1.id
        LEFT JOIN users u2 ON c.updated_by = u2.id
        LEFT JOIN equipment e ON c.id = e.category_id AND e.deleted_at IS NULL
      `;

      const params = [];
      
      if (!includeInactive) {
        query += ' WHERE c.is_active = true';
      }

      query += ` GROUP BY c.id, u1.username, u2.username`;
      query += ` ORDER BY c.${sortBy} ${sortOrder}`;

      const result = await db.query(query, params);
      return result.rows.map(row => new Category(row));
    } catch (error) {
      console.error('Errore nel recupero delle categorie:', error);
      throw error;
    }
  }

  // Trova categoria per ID
  static async findById(id) {
    try {
      const query = `
        SELECT c.*, 
               u1.username as created_by_username,
               u2.username as updated_by_username,
               COUNT(e.id) as equipment_count
        FROM categories c
        LEFT JOIN users u1 ON c.created_by = u1.id
        LEFT JOIN users u2 ON c.updated_by = u2.id
        LEFT JOIN equipment e ON c.id = e.category_id AND e.deleted_at IS NULL
        WHERE c.id = $1
        GROUP BY c.id, u1.username, u2.username
      `;
      
      const result = await db.query(query, [id]);
      return result.rows.length > 0 ? new Category(result.rows[0]) : null;
    } catch (error) {
      console.error('Errore nel recupero della categoria:', error);
      throw error;
    }
  }

  // Trova categoria per nome
  static async findByName(name) {
    try {
      const query = 'SELECT * FROM categories WHERE LOWER(name) = LOWER($1)';
      const result = await db.query(query, [name]);
      return result.rows.length > 0 ? new Category(result.rows[0]) : null;
    } catch (error) {
      console.error('Errore nel recupero della categoria per nome:', error);
      throw error;
    }
  }

  // Crea una nuova categoria
  static async create(categoryData) {
    try {
      const {
        name,
        description = null,
        color = '#007bff',
        icon = 'box',
        created_by
      } = categoryData;

      const query = `
        INSERT INTO categories (name, description, color, icon, created_by)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `;
      
      const values = [name, description, color, icon, created_by];
      const result = await db.query(query, values);
      
      return new Category(result.rows[0]);
    } catch (error) {
      console.error('Errore nella creazione della categoria:', error);
      throw error;
    }
  }

  // Aggiorna la categoria
  async update(updateData) {
    try {
      const allowedFields = ['name', 'description', 'color', 'icon', 'is_active'];
      const updates = [];
      const values = [];
      let paramCount = 1;

      // Costruisci la query dinamicamente
      for (const [key, value] of Object.entries(updateData)) {
        if (allowedFields.includes(key) && value !== undefined) {
          updates.push(`${key} = $${paramCount}`);
          values.push(value);
          paramCount++;
        }
      }

      if (updates.length === 0) {
        throw new Error('Nessun campo valido da aggiornare');
      }

      // Aggiungi updated_by se fornito
      if (updateData.updated_by) {
        updates.push(`updated_by = $${paramCount}`);
        values.push(updateData.updated_by);
        paramCount++;
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(this.id);

      const query = `
        UPDATE categories 
        SET ${updates.join(', ')}
        WHERE id = $${paramCount}
        RETURNING *
      `;

      const result = await db.query(query, values);
      
      if (result.rows.length === 0) {
        throw new Error('Categoria non trovata');
      }

      // Aggiorna l'istanza corrente
      Object.assign(this, result.rows[0]);
      return this;
    } catch (error) {
      console.error('Errore nell\'aggiornamento della categoria:', error);
      throw error;
    }
  }

  // Disattiva la categoria (soft delete)
  async deactivate(userId, reason = null) {
    try {
      // Verifica che non ci siano attrezzature attive in questa categoria
      const equipmentCheck = await db.query(
        'SELECT COUNT(*) as count FROM equipment WHERE category_id = $1 AND deleted_at IS NULL',
        [this.id]
      );

      if (parseInt(equipmentCheck.rows[0].count) > 0) {
        throw new Error('Impossibile disattivare una categoria con attrezzature attive');
      }

      const query = `
        UPDATE categories 
        SET is_active = false, updated_by = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `;
      
      const result = await db.query(query, [userId, this.id]);
      
      if (result.rows.length === 0) {
        throw new Error('Categoria non trovata');
      }

      // Log dell'azione
      await db.query(
        `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details)
         VALUES ($1, 'deactivate', 'category', $2, $3)`,
        [userId, this.id, JSON.stringify({ reason, previous_status: 'active' })]
      );

      Object.assign(this, result.rows[0]);
      return this;
    } catch (error) {
      console.error('Errore nella disattivazione della categoria:', error);
      throw error;
    }
  }

  // Riattiva la categoria
  async activate(userId) {
    try {
      const query = `
        UPDATE categories 
        SET is_active = true, updated_by = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `;
      
      const result = await db.query(query, [userId, this.id]);
      
      if (result.rows.length === 0) {
        throw new Error('Categoria non trovata');
      }

      // Log dell'azione
      await db.query(
        `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details)
         VALUES ($1, 'activate', 'category', $2, $3)`,
        [userId, this.id, JSON.stringify({ previous_status: 'inactive' })]
      );

      Object.assign(this, result.rows[0]);
      return this;
    } catch (error) {
      console.error('Errore nella riattivazione della categoria:', error);
      throw error;
    }
  }

  // Ottieni statistiche della categoria
  async getStats() {
    try {
      const query = `
        SELECT 
          COUNT(e.id) as total_equipment,
          COUNT(CASE WHEN e.status = 'disponibile' THEN 1 END) as available_equipment,
          COUNT(CASE WHEN e.status = 'in_prestito' THEN 1 END) as borrowed_equipment,
          COUNT(CASE WHEN e.status = 'in_manutenzione' THEN 1 END) as maintenance_equipment,
          COUNT(CASE WHEN e.status = 'fuori_servizio' THEN 1 END) as out_of_service_equipment,
          COALESCE(AVG(e.purchase_price), 0) as avg_purchase_price,
          COALESCE(SUM(e.purchase_price), 0) as total_value
        FROM equipment e
        WHERE e.category_id = $1 AND e.deleted_at IS NULL
      `;
      
      const result = await db.query(query, [this.id]);
      return result.rows[0];
    } catch (error) {
      console.error('Errore nel recupero delle statistiche della categoria:', error);
      throw error;
    }
  }

  // Ottieni le attrezzature della categoria
  async getEquipment(options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        status = null,
        sortBy = 'name',
        sortOrder = 'ASC'
      } = options;

      const offset = (page - 1) * limit;
      let query = `
        SELECT e.*, c.name as category_name
        FROM equipment e
        JOIN categories c ON e.category_id = c.id
        WHERE e.category_id = $1 AND e.deleted_at IS NULL
      `;
      
      const params = [this.id];
      let paramCount = 2;

      if (status) {
        query += ` AND e.status = $${paramCount}`;
        params.push(status);
        paramCount++;
      }

      query += ` ORDER BY e.${sortBy} ${sortOrder}`;
      query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
      params.push(limit, offset);

      const result = await db.query(query, params);
      return result.rows;
    } catch (error) {
      console.error('Errore nel recupero delle attrezzature della categoria:', error);
      throw error;
    }
  }

  // Serializzazione JSON
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      color: this.color,
      icon: this.icon,
      is_active: this.is_active,
      created_at: this.created_at,
      updated_at: this.updated_at,
      created_by: this.created_by,
      updated_by: this.updated_by,
      equipment_count: this.equipment_count || 0
    };
  }
}

module.exports = Category;