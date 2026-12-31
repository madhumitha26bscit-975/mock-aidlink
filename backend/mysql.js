/**
 * Optional MySQL connection module for Aidlink.
 * Set DB_CLIENT=mysql in your .env and install `mysql2`:
 *   npm install mysql2
 * Run backend/mysql_schema.sql against your MySQL server to create all tables.
 */

let pool = null;

function getMysqlConfig() {
  return {
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'aidlink_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  };
}

function getMysqlPool() {
  if (pool) return pool;
  let mysql;
  try {
    mysql = require('mysql2/promise');
  } catch {
    throw new Error('mysql2 is not installed. Run "npm install mysql2" to use MySQL.');
  }
  pool = mysql.createPool(getMysqlConfig());
  return pool;
}

async function testMysqlConnection() {
  const conn = await getMysqlPool().getConnection();
  try {
    await conn.ping();
    return { connected: true, database: getMysqlConfig().database };
  } finally {
    conn.release();
  }
}

module.exports = { getMysqlConfig, getMysqlPool, testMysqlConnection };
