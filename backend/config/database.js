const { Pool } = require('pg');
require('dotenv').config();

// Configurazione del pool di connessioni PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'gestionale_attrezzature',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  max: 20, // Numero massimo di connessioni nel pool
  idleTimeoutMillis: 30000, // Timeout per connessioni inattive
  connectionTimeoutMillis: 2000, // Timeout per nuove connessioni
});

// Test della connessione
pool.on('connect', () => {
  console.log('✅ Connesso al database PostgreSQL');
});

pool.on('error', (err) => {
  console.error('❌ Errore connessione database:', err);
  process.exit(-1);
});

// Funzione per testare la connessione
const testConnection = async () => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    console.log('🔗 Test connessione database:', result.rows[0]);
    client.release();
    return true;
  } catch (err) {
    console.error('❌ Errore test connessione:', err);
    return false;
  }
};

// Funzione per eseguire query
const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('📊 Query eseguita:', { text, duration, rows: res.rowCount });
    return res;
  } catch (err) {
    console.error('❌ Errore query:', err);
    throw err;
  }
};

// Funzione per transazioni
const transaction = async (callback) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = {
  pool,
  query,
  transaction,
  testConnection
};