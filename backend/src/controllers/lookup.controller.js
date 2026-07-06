const asyncHandler = require('../utils/asyncHandler');
const { execute, isMockMode } = require('../config/db');

const listCategories = asyncHandler(async (req, res) => {
  if (isMockMode()) {
    return res.json([
      { category_id: 1, category_code: 'BEV', category_name: 'Beverages' },
      { category_id: 2, category_code: 'DAIRY', category_name: 'Dairy Products' },
      { category_id: 3, category_code: 'FOOD', category_name: 'Food Products' }
    ]);
  }
  const result = await execute('SELECT category_id, category_code, category_name FROM item_category WHERE is_active = \'Y\' ORDER BY category_name');
  res.json(result.rows);
});

const listRoutes = asyncHandler(async (req, res) => {
  if (isMockMode()) {
    return res.json([
      { route_id: 1, route_name: 'Johar Town Route A' },
      { route_id: 2, route_name: 'Model Town Route A' }
    ]);
  }
  const result = await execute('SELECT route_id, route_name FROM route_mstr WHERE is_active = \'Y\' ORDER BY route_name');
  res.json(result.rows);
});

const listSalesmen = asyncHandler(async (req, res) => {
  if (isMockMode()) {
    return res.json([
      { salesman_id: 1, salesman_name: 'Salesman One' },
      { salesman_id: 2, salesman_name: 'Salesman Two' }
    ]);
  }
  const result = await execute('SELECT salesman_id, salesman_name FROM salesman_mstr WHERE is_active = \'Y\' ORDER BY salesman_name');
  res.json(result.rows);
});

const listItems = asyncHandler(async (req, res) => {
  if (isMockMode()) {
    return res.json([
      { item_id: 1, item_code: 'ITM-001', item_name: 'Tea Premix 1kg', trade_price: 950, retail_price: 1050 },
      { item_id: 2, item_code: 'ITM-002', item_name: 'Milk Powder 900g', trade_price: 1800, retail_price: 1950 },
      { item_id: 3, item_code: 'ITM-003', item_name: 'Noodles Pack', trade_price: 1250, retail_price: 1400 },
      { item_id: 4, item_code: 'ITM-004', item_name: 'Coffee Sachet Box', trade_price: 2200, retail_price: 2400 }
    ]);
  }
  const result = await execute("SELECT item_id, item_code, item_name, trade_price, retail_price FROM item_mstr WHERE is_active = 'Y' ORDER BY item_name");
  res.json(result.rows);
});

const listCustomers = asyncHandler(async (req, res) => {
  if (isMockMode()) {
    return res.json([
      { customer_id: 1, shop_name: 'Samee General Store' },
      { customer_id: 2, shop_name: 'Lahore Mart' }
    ]);
  }
  const result = await execute("SELECT customer_id, shop_name FROM customer_mstr WHERE is_active = 'Y' ORDER BY shop_name");
  res.json(result.rows);
});

module.exports = { listCategories, listRoutes, listSalesmen, listItems, listCustomers };
