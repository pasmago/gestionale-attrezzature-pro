const { pool } = require('../config/database');
const crypto = require('crypto');

class RefreshToken {
  constructor(tokenData) {
    this.id = tokenData.id;
    this.token = tokenData.token;
    this.userId = tokenData.user_id;
    this.expiresAt = tokenData.expires_at;
    this.isRevoked = tokenData.is_revoked || false;
    this.createdAt = tokenData.created_at;
    this.revokedAt = tokenData.revoked_at;
    this.ipAddress = tokenData.ip_address;
    this.userAgent = tokenData.user_agent;
  }

  // Genera un nuovo refresh token
  static async create(userId, ipAddress = null, userAgent = null) {
    // Genera token sicuro
    const token = crypto.randomBytes(64).toString('hex');
    
    // Calcola scadenza (default 7 giorni)
    const expiryDays = parseInt(process.env.JWT_REFRESH_EXPIRES_DAYS) || 7;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiryDays);

    const query = `
      INSERT INTO refresh_tokens (token, user_id, expires_at, ip_address, user_agent, created_at)
      VALUES ($1, $2, $3, $4, $5, NOW())
      RETURNING *
    `;
    
    const values = [token, userId, expiresAt, ipAddress, userAgent];
    const result = await pool.query(query, values);
    
    return new RefreshToken(result.rows[0]);
  }

  // Trova refresh token per token string
  static async findByToken(token) {
    const query = `
      SELECT rt.*, u.username, u.email, u.role, u.is_active as user_active
      FROM refresh_tokens rt
      JOIN users u ON rt.user_id = u.id
      WHERE rt.token = $1
    `;
    
    const result = await pool.query(query, [token]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const tokenData = result.rows[0];
    const refreshToken = new RefreshToken(tokenData);
    
    // Aggiungi dati utente
    refreshToken.user = {
      id: tokenData.user_id,
      username: tokenData.username,
      email: tokenData.email,
      role: tokenData.role,
      isActive: tokenData.user_active
    };
    
    return refreshToken;
  }

  // Trova tutti i token di un utente
  static async findByUserId(userId, includeRevoked = false) {
    let query = `
      SELECT * FROM refresh_tokens 
      WHERE user_id = $1
    `;
    
    if (!includeRevoked) {
      query += ' AND is_revoked = false';
    }
    
    query += ' ORDER BY created_at DESC';
    
    const result = await pool.query(query, [userId]);
    return result.rows.map(row => new RefreshToken(row));
  }

  // Verifica se il token è valido
  isValid() {
    if (this.isRevoked) {
      return false;
    }
    
    if (new Date() > new Date(this.expiresAt)) {
      return false;
    }
    
    if (this.user && !this.user.isActive) {
      return false;
    }
    
    return true;
  }

  // Revoca il token
  async revoke() {
    const query = `
      UPDATE refresh_tokens 
      SET is_revoked = true, revoked_at = NOW()
      WHERE id = $1
    `;
    
    await pool.query(query, [this.id]);
    this.isRevoked = true;
    this.revokedAt = new Date();
  }

  // Revoca tutti i token di un utente
  static async revokeAllByUserId(userId) {
    const query = `
      UPDATE refresh_tokens 
      SET is_revoked = true, revoked_at = NOW()
      WHERE user_id = $1 AND is_revoked = false
    `;
    
    const result = await pool.query(query, [userId]);
    return result.rowCount;
  }

  // Revoca tutti i token tranne quello corrente
  static async revokeAllExceptCurrent(userId, currentTokenId) {
    const query = `
      UPDATE refresh_tokens 
      SET is_revoked = true, revoked_at = NOW()
      WHERE user_id = $1 AND id != $2 AND is_revoked = false
    `;
    
    const result = await pool.query(query, [userId, currentTokenId]);
    return result.rowCount;
  }

  // Pulisci token scaduti
  static async cleanupExpired() {
    const query = `
      DELETE FROM refresh_tokens 
      WHERE expires_at < NOW() OR 
            (is_revoked = true AND revoked_at < NOW() - INTERVAL '30 days')
    `;
    
    const result = await pool.query(query);
    return result.rowCount;
  }

  // Ottieni statistiche sui token
  static async getStats(userId = null) {
    let query = `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN is_revoked = false AND expires_at > NOW() THEN 1 END) as active,
        COUNT(CASE WHEN is_revoked = true THEN 1 END) as revoked,
        COUNT(CASE WHEN expires_at <= NOW() THEN 1 END) as expired
      FROM refresh_tokens
    `;
    
    const values = [];
    if (userId) {
      query += ' WHERE user_id = $1';
      values.push(userId);
    }
    
    const result = await pool.query(query, values);
    return {
      total: parseInt(result.rows[0].total),
      active: parseInt(result.rows[0].active),
      revoked: parseInt(result.rows[0].revoked),
      expired: parseInt(result.rows[0].expired)
    };
  }

  // Ottieni token attivi per utente con dettagli
  static async getActiveTokensForUser(userId) {
    const query = `
      SELECT 
        id,
        LEFT(token, 8) || '...' as token_preview,
        created_at,
        expires_at,
        ip_address,
        user_agent,
        CASE 
          WHEN created_at > NOW() - INTERVAL '1 hour' THEN 'Molto recente'
          WHEN created_at > NOW() - INTERVAL '1 day' THEN 'Recente'
          WHEN created_at > NOW() - INTERVAL '7 days' THEN 'Questa settimana'
          ELSE 'Più vecchio'
        END as age_category
      FROM refresh_tokens 
      WHERE user_id = $1 AND is_revoked = false AND expires_at > NOW()
      ORDER BY created_at DESC
    `;
    
    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  // Serializza per JSON (nasconde il token completo)
  toJSON() {
    return {
      id: this.id,
      tokenPreview: this.token ? this.token.substring(0, 8) + '...' : null,
      userId: this.userId,
      expiresAt: this.expiresAt,
      isRevoked: this.isRevoked,
      createdAt: this.createdAt,
      revokedAt: this.revokedAt,
      ipAddress: this.ipAddress,
      userAgent: this.userAgent
    };
  }
}

module.exports = RefreshToken;