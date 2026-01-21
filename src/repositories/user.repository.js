const { run, get, all } = require("../db/database");

async function createUser({ name, email, password, role }) {
  const sql = `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`;
  const { insertId } = await run(sql, [name, email, password, role]);
  return await findById(insertId);
}

async function findByEmail(email) {
  const sql = `SELECT id, name, email, password, role, created_at, updated_at FROM users WHERE email = ?`;
  return await get(sql, [email]);
}

async function findById(id) {
  const sql = `SELECT id, name, email, password, role, created_at, updated_at FROM users WHERE id = ?`;
  return await get(sql, [id]);
}

async function findAll() {
  const sql = `SELECT id, name, email, role, created_at, updated_at FROM users ORDER BY id DESC`;
  return await all(sql);
}

module.exports = { createUser, findByEmail, findById, findAll };
