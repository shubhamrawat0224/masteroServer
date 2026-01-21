const { hashPassword, comparePassword } = require('./password.service');
const usersRepo = require('../repositories/user.repository');
const { sign } = require('./token.service');

async function register({ name, email, password, role }) {
  const existing = await usersRepo.findByEmail(email);
  if (existing) {
    const err = new Error('Email already registered');
    err.status = 409;
    throw err;
  }
  const hashed = await hashPassword(password);
  const user = await usersRepo.createUser({ name, email, password: hashed, role: role || 'employee' });
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

async function login({ email, password }) {
  const user = await usersRepo.findByEmail(email);
  if (!user) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }
  const ok = await comparePassword(password, user.password);
  if (!ok) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }
  const token = sign({ id: user.id, role: user.role });
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}

module.exports = { register, login };

