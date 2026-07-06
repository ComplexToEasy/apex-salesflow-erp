const bcrypt = require('bcryptjs');

async function verifyPassword(inputPassword, storedPassword) {
  if (!storedPassword) return false;

  // Seed data uses plain password only for first local development login.
  // In production, update all stored passwords to bcrypt hashes.
  if (storedPassword.startsWith('$2a$') || storedPassword.startsWith('$2b$') || storedPassword.startsWith('$2y$')) {
    return bcrypt.compare(inputPassword, storedPassword);
  }

  return inputPassword === storedPassword;
}

async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

module.exports = { verifyPassword, hashPassword };
