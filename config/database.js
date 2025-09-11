const sql = require('mssql');
require('dotenv').config();

// Database configuration
const config = {
  user: process.env.DB_USER || 'raviya',
  password: process.env.DB_PASSWORD || '123',
  server: process.env.DB_SERVER || 'Ravindu\\SQLEXPRESS',
  database: process.env.DB_DATABASE || 'TireStore',
  options: {
    trustServerCertificate: true,
    trustedConnection: false,
    enableArithAbort: true,
    encrypt: false, // Set to true if using Azure
    instanceName: 'SQLEXPRESS'
  },
  port: parseInt(process.env.DB_PORT) || 1433,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  },
  requestTimeout: 60000,
  connectionTimeout: 60000
};

let poolPromise;

// Create connection pool
const getPool = () => {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(config)
      .connect()
      .then(pool => {
        console.log('✅ Connected to SQL Server Database');
        
        // Handle connection errors
        pool.on('error', err => {
          console.error('❌ Database connection error:', err);
          poolPromise = null; // Reset pool promise to allow reconnection
        });
        
        return pool;
      })
      .catch(err => {
        console.error('❌ Failed to connect to SQL Server:', err);
        poolPromise = null; // Reset pool promise to allow retry
        throw err;
      });
  }
  return poolPromise;
};

// Test database connection
const testConnection = async () => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT 1 as test');
    console.log('🔍 Database connection test successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection test failed:', error);
    return false;
  }
};

// Close database connection
const closeConnection = async () => {
  try {
    if (poolPromise) {
      const pool = await poolPromise;
      await pool.close();
      poolPromise = null;
      console.log('🔒 Database connection closed');
    }
  } catch (error) {
    console.error('❌ Error closing database connection:', error);
  }
};

module.exports = {
  getPool,
  testConnection,
  closeConnection,
  sql
};