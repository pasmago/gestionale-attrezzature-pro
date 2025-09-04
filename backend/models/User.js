const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

class User {
  constructor(userData) {
    this.id = userData.id;
    this.username = userData.username;
    this.email = userData.email;
    this.password = userData.password;
    this.role = userData.role || 'operator';
    this.isActive = userData.is_active !== undefined ? userData.is_active : true;
    this.createdAt = userData.created_at;
    this.updatedAt = userData.updated_at;
    this.lastLogin = userData.last_login;
  }

  // Crea un nuovo utente
  static async create(userData) {
    const { username, email, password, role = 'operator' } = userData;
    
    // Hash della password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    const query = `
      INSERT INTO users (username, email, password, role, is_active, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      RETURNING id, username, email, role, is_active, created_at, updated_at
    `;
    
    const values = [username, email, hashedPassword, role, true];
    const result = await pool.query(query, values);
    
    return new User(result.rows[0]);
  }

  // Trova utente per ID
  static async findById(id) {
    const query = 'SELECT * FROM users WHERE id = $1 AND is_active = true';
    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return new User(result.rows[0]);
  }

  // Trova utente per email
  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1 AND is_active = true';
    const result = await pool.query(query, [email]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return new User(result.rows[0]);
  }

  // Trova utente per username
  static async findByUsername(username) {
    const query = 'SELECT * FROM users WHERE username = $1 AND is_active = true';
    const result = await pool.query(query, [username]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return new User(result.rows[0]);
  }

  // Verifica password
  async verifyPassword(password) {
    return await bcrypt.compare(password, this.password);
  }

  // Aggiorna ultimo login
  async updateLastLogin() {
    const query = 'UPDATE users SET last_login = NOW(), updated_at = NOW() WHERE id = $1';
    await pool.query(query, [this.id]);
    this.lastLogin = new Date();
  }

  // Aggiorna utente
  async update(updateData) {
    const allowedFields = ['username', 'email', 'role', 'is_active'];
    const updates = [];
    const values = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(updateData)) {
      if (allowedFields.includes(key)) {
        updates.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }

    if (updates.length === 0) {
      throw new Error('Nessun campo valido da aggiornare');
    }

    updates.push(`updated_at = NOW()`);
    values.push(this.id);

    const query = `
      UPDATE users 
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, username, email, role, is_active, created_at, updated_at, last_login
    `;

    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error('Utente non trovato');
    }

    // Aggiorna i dati dell'istanza corrente
    Object.assign(this, result.rows[0]);
    return this;
  }

  // Cambia password
  async changePassword(newPassword) {
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    
    const query = 'UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2';
    await pool.query(query, [hashedPassword, this.id]);
    
    this.password = hashedPassword;
  }

  // Disattiva utente (soft delete)
  async deactivate() {
    const query = 'UPDATE users SET is_active = false, updated_at = NOW() WHERE id = $1';
    await pool.query(query, [this.id]);
    this.isActive = false;
  }

  // Ottieni tutti gli utenti (solo per admin)
  static async getAll(limit = 50, offset = 0) {
    const query = `
      SELECT id, username, email, role, is_active, created_at, updated_at, last_login
      FROM users 
      WHERE is_active = true
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `;
    
    const result = await pool.query(query, [limit, offset]);
    return result.rows.map(row => new User(row));
  }

  // Conta utenti totali
  static async count() {
    const query = 'SELECT COUNT(*) as total FROM users WHERE is_active = true';
    const result = await pool.query(query);
    return parseInt(result.rows[0].total);
  }

  // Serializza per JSON (rimuove password)
  toJSON() {
    const { password, ...userWithoutPassword } = this;
    return userWithoutPassword;
  }

  // Verifica se l'utente ha un ruolo specifico
  hasRole(role) {
    return this.role === role;
  }

  // Verifica se l'utente è admin
  isAdmin() {
    return this.role === 'admin';
  }

  // Verifica se l'utente è operatore
  isOperator() {
    return this.role === 'operator';
  }
}

module.exports = User;