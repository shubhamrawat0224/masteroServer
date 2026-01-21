const { run, get, all } = require("../db/database");

async function createTask({
  title,
  description,
  assigned_to,
  status = "pending",
  due_date,
}) {
  const sql = `INSERT INTO tasks (title, description, assigned_to, status, due_date) VALUES (?, ?, ?, ?, ?)`;
  const { insertId } = await run(sql, [
    title,
    description || null,
    assigned_to || null,
    status,
    due_date || null,
  ]);
  return await findByIdWithAssignee(insertId);
}

async function findAllWithAssignee() {
  const sql = `
    SELECT t.*, u.name AS assignee_name, u.email AS assignee_email
    FROM tasks t
    LEFT JOIN users u ON t.assigned_to = u.id
    ORDER BY t.id DESC
  `;
  return await all(sql);
}

async function findById(id) {
  const sql = `SELECT * FROM tasks WHERE id = ?`;
  return await get(sql, [id]);
}

async function findByIdWithAssignee(id) {
  const sql = `
    SELECT t.*, u.name AS assignee_name, u.email AS assignee_email
    FROM tasks t
    LEFT JOIN users u ON t.assigned_to = u.id
    WHERE t.id = ?
  `;
  return await get(sql, [id]);
}

async function updateTask(id, fields) {
  const sets = [];
  const params = [];
  if (fields.title !== undefined) {
    sets.push("title = ?");
    params.push(fields.title);
  }
  if (fields.description !== undefined) {
    sets.push("description = ?");
    params.push(fields.description);
  }
  if (fields.status !== undefined) {
    sets.push("status = ?");
    params.push(fields.status);
  }
  if (fields.assigned_to !== undefined) {
    sets.push("assigned_to = ?");
    params.push(fields.assigned_to);
  }
  if (fields.due_date !== undefined) {
    sets.push("due_date = ?");
    params.push(fields.due_date);
  }
  if (sets.length === 0) return await findByIdWithAssignee(id);

  const sql = `UPDATE tasks SET ${sets.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
  params.push(id);
  await run(sql, params);
  return await findByIdWithAssignee(id);
}

async function findByUserIdWithAssignee(userId) {
  const sql = `
    SELECT t.*, u.name AS assignee_name, u.email AS assignee_email
    FROM tasks t
    LEFT JOIN users u ON t.assigned_to = u.id
    WHERE t.assigned_to = ?
    ORDER BY t.id DESC
  `;
  return await all(sql, [userId]);
}

async function checkUserExists(userId) {
  const sql = `SELECT COUNT(*) as count FROM users WHERE id = ?`;
  const result = await get(sql, [userId]);
  return result.count > 0;
}

module.exports = {
  createTask,
  findAllWithAssignee,
  findById,
  findByIdWithAssignee,
  updateTask,
  findByUserIdWithAssignee,
  checkUserExists,
};
