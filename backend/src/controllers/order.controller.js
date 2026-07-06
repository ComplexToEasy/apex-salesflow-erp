const asyncHandler = require('../utils/asyncHandler');
const { execute, getConnection, oracledb, isMockMode } = require('../config/db');
const mock = require('../data/mockData');

const listOrders = asyncHandler(async (req, res) => {
  if (isMockMode()) return res.json(mock.orders);

  const result = await execute(`
    SELECT om.order_id, om.order_no, TO_CHAR(om.order_date, 'YYYY-MM-DD') AS order_date,
           c.shop_name, s.salesman_name, om.order_status, om.net_amount
      FROM order_mstr om
      JOIN customer_mstr c ON c.customer_id = om.customer_id
      LEFT JOIN salesman_mstr s ON s.salesman_id = om.salesman_id
     ORDER BY om.order_date DESC, om.order_id DESC
  `);
  res.json(result.rows);
});

const createOrder = asyncHandler(async (req, res) => {
  const { customerId, salesmanId, remarks, items } = req.body;
  if (!customerId || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Customer and at least one item are required' });
  }

  if (isMockMode()) {
    return res.status(201).json({ message: 'Order saved in mock mode', orderNo: `ORD-MOCK-${Date.now()}` });
  }

  let connection;
  try {
    connection = await getConnection();
    const idResult = await connection.execute('SELECT order_mstr_seq.NEXTVAL AS ID FROM dual', [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
    const orderId = idResult.rows[0].ID;
    const orderNo = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${orderId}`;

    let grossAmount = 0;
    for (const item of items) {
      const qty = Number(item.qty || 0);
      const rate = Number(item.rate || 0);
      const discount = Number(item.discountAmount || 0);
      grossAmount += (qty * rate) - discount;
    }

    await connection.execute(`
      INSERT INTO order_mstr (order_id, order_no, order_date, customer_id, salesman_id, gross_amount, discount_amount, net_amount, remarks)
      VALUES (:orderId, :orderNo, SYSDATE, :customerId, :salesmanId, :grossAmount, 0, :grossAmount, :remarks)
    `, { orderId, orderNo, customerId, salesmanId: salesmanId || null, grossAmount, remarks: remarks || null });

    for (const item of items) {
      const qty = Number(item.qty || 0);
      const rate = Number(item.rate || 0);
      const discount = Number(item.discountAmount || 0);
      const lineTotal = (qty * rate) - discount;
      await connection.execute(`
        INSERT INTO order_dtl (order_id, item_id, qty, rate, discount_amount, line_total)
        VALUES (:orderId, :itemId, :qty, :rate, :discount, :lineTotal)
      `, { orderId, itemId: item.itemId, qty, rate, discount, lineTotal });
    }

    await connection.commit();
    res.status(201).json({ message: 'Order created successfully', orderId, orderNo });
  } catch (err) {
    if (connection) await connection.rollback();
    throw err;
  } finally {
    if (connection) await connection.close();
  }
});

module.exports = { listOrders, createOrder };
