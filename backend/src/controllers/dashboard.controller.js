const asyncHandler = require('../utils/asyncHandler');
const { execute, isMockMode } = require('../config/db');
const mock = require('../data/mockData');

const getSummary = asyncHandler(async (req, res) => {
  if (isMockMode()) return res.json(mock.dashboard);

  const result = await execute('SELECT * FROM vw_dashboard_summary');
  res.json(result.rows[0] || {});
});

module.exports = { getSummary };
