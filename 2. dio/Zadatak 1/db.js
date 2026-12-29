const fs = require('fs');
const path = require('path');
const mysql = require('mysql2');

function loadLocalEnv() {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(envPath);
  }
}

function createPool() {
  loadLocalEnv();
  return mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'wt_lv9_zadatak1',
    waitForConnections: true,
    connectionLimit: 10
  });
}

module.exports = { createPool };
