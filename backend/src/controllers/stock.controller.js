const asyncHandler = require('../utils/asyncHandler');
const { execute, isMockMode } = require('../config/db');
const mock = require('../data/mockData');

const listStock = asyncHandler(async (req, res) => {
  if (isMockMode()) return res.json(mock.stock);

  const result = await execute(`
    SELECT item_code, item_name, warehouse_name, stock_qty, stock_value
      FROM vw_stock_summary
     ORDER BY item_name
  `);
  res.json(result.rows);
});

const adjustStock = asyncHandler(async (req, res) => {
  const { itemId, trxType, qty, rate, remarks } = req.body;
  if (!itemId || !qty) return res.status(400).json({ message: 'Item and quantity are required' });

  if (isMockMode()) {
    return res.json({ message: 'Stock adjustment saved in mock mode' });
  }

  await execute(`
    INSERT INTO stock_ledger (branch_id, warehouse_id, item_id, trx_type, ref_no, qty, rate, remarks)
    VALUES (1, 1, :itemId, :trxType, 'ADJ-' || TO_CHAR(SYSDATE, 'YYYYMMDD-HH24MISS'), :qty, :rate, :remarks)
  `, {
    itemId,
    trxType: trxType || 'ADJUST_IN',
    qty: Number(qty),
    rate: Number(rate || 0),
    remarks: remarks || null
  }, { autoCommit: true });

  res.json({ message: 'Stock adjustment recorded successfully' });
});

module.exports = { listStock, adjustStock };
