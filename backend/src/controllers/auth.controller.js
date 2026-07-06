const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const { execute, isMockMode } = require('../config/db');
const { verifyPassword } = require('../utils/password');

const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  if (isMockMode()) {
    if (username === 'admin' && password === 'admin123') {
      const user = { USER_ID: 1, FULL_NAME: 'Administrator', USERNAME: 'admin', ROLE_CODE: 'ADMIN' };
      const token = jwt.sign({ id: user.USER_ID, username: user.USERNAME, role: user.ROLE_CODE }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: process.env.JWT_EXPIRES_IN || '8h' });
      return res.json({ token, user });
    }
    return res.status(401).json({ message: 'Invalid login' });
  }

  const result = await execute(
    `SELECT user_id, full_name, username, password_hash, role_code
       FROM app_users
      WHERE LOWER(username) = LOWER(:username)
        AND is_active = 'Y'`,
    { username }
  );

  const user = result.rows[0];
  if (!user || !(await verifyPassword(password, user.PASSWORD_HASH))) {
    return res.status(401).json({ message: 'Invalid login' });
  }

  const token = jwt.sign(
    { id: user.USER_ID, username: user.USERNAME, role: user.ROLE_CODE },
    process.env.JWT_SECRET || 'dev_secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  delete user.PASSWORD_HASH;
  res.json({ token, user });
});

module.exports = { login };
