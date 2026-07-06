const oracledb = require('oracledb');

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.autoCommit = false;

function isMockMode() {
  return String(process.env.DB_MOCK).toLowerCase() === 'true';
}

async function initPool() {
  if (isMockMode()) {
    console.log('DB_MOCK=true, Oracle pool not created.');
    return;
  }

  try {
    oracledb.initOracleClient();
  } catch (err) {
    console.warn('Thick mode not available, falling back to Thin mode:', err.message);
  }

  await oracledb.createPool({
    user: process.env.ORACLE_USER,
    password: process.env.ORACLE_PASSWORD,
    connectString: process.env.ORACLE_CONNECT_STRING,
    poolMin: Number(process.env.ORACLE_POOL_MIN || 1),
    poolMax: Number(process.env.ORACLE_POOL_MAX || 10),
    poolIncrement: Number(process.env.ORACLE_POOL_INCREMENT || 1)
  });
}

async function getConnection() {
  if (isMockMode()) {
    throw new Error('Oracle connection requested while DB_MOCK=true');
  }
  return oracledb.getConnection();
}

async function execute(sql, binds = {}, options = {}) {
  let connection;
  try {
    connection = await getConnection();
    const result = await connection.execute(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      autoCommit: options.autoCommit === true,
      ...options
    });
    return result;
  } finally {
    if (connection) await connection.close();
  }
}

async function closePool() {
  if (!isMockMode()) {
    try {
      const pool = oracledb.getPool();
      await pool.close(10);
    } catch (err) {
      if (!String(err.message).includes('NJS-047')) {
        console.error('Error closing Oracle pool:', err.message);
      }
    }
  }
}

module.exports = { oracledb, initPool, getConnection, execute, closePool, isMockMode };
