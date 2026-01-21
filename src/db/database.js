const mysql = require("mysql2/promise");

let pool;

function getPool() {
  if (pool) return pool;

  pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "mastero",
    password: process.env.DB_PASSWORD || "mastero",
    database: process.env.DB_NAME || "mastero",
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    acquireTimeout: 60000,
    timeout: 60000,
  });

  return pool;
}

async function query(sql, params = []) {
  const connection = await getPool().getConnection();
  try {
    const [rows, fields] = await connection.execute(sql, params);
    return rows;
  } finally {
    connection.release();
  }
}

async function run(sql, params = []) {
  const connection = await getPool().getConnection();
  try {
    const [result] = await connection.execute(sql, params);
    return { insertId: result.insertId, affectedRows: result.affectedRows };
  } finally {
    connection.release();
  }
}

async function get(sql, params = []) {
  const rows = await query(sql, params);
  return rows[0] || null;
}

async function all(sql, params = []) {
  return await query(sql, params);
}

async function close() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

module.exports = { getPool, query, run, get, all, close };
