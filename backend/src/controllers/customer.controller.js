const asyncHandler = require('../utils/asyncHandler');
const { execute, isMockMode } = require('../config/db');
const mock = require('../data/mockData');

const listCustomers = asyncHandler(async (req, res) => {
  if (isMockMode()) return res.json(mock.customers);

  const result = await execute(`
    SELECT c.customer_id, c.customer_code, c.shop_name, c.owner_name, c.mobile_no,
           c.address, c.credit_limit, c.current_balance, r.route_name, c.is_active
      FROM customer_mstr c
      LEFT JOIN route_mstr r ON r.route_id = c.route_id
     ORDER BY c.shop_name
  `);
  res.json(result.rows);
});

const createCustomer = asyncHandler(async (req, res) => {
  const { routeId, customerCode, shopName, ownerName, mobileNo, address, creditLimit } = req.body;
  if (!customerCode || !shopName) return res.status(400).json({ message: 'Customer code and shop name are required' });

  if (isMockMode()) {
    return res.status(201).json({ message: 'Customer saved in mock mode', customerCode, shopName });
  }

  await execute(`
    INSERT INTO customer_mstr (route_id, customer_code, shop_name, owner_name, mobile_no, address, credit_limit)
    VALUES (:routeId, :customerCode, :shopName, :ownerName, :mobileNo, :address, :creditLimit)
  `, {
    routeId: routeId || null,
    customerCode,
    shopName,
    ownerName: ownerName || null,
    mobileNo: mobileNo || null,
    address: address || null,
    creditLimit: Number(creditLimit || 0)
  }, { autoCommit: true });

  res.status(201).json({ message: 'Customer created successfully' });
});

const updateCustomer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { routeId, customerCode, shopName, ownerName, mobileNo, address, creditLimit, isActive } = req.body;
  if (!customerCode || !shopName) return res.status(400).json({ message: 'Customer code and shop name are required' });

  if (isMockMode()) {
    return res.json({ message: 'Customer updated in mock mode', customerCode, shopName });
  }

  await execute(`
    UPDATE customer_mstr
       SET route_id = :routeId, customer_code = :customerCode, shop_name = :shopName,
           owner_name = :ownerName, mobile_no = :mobileNo, address = :address,
           credit_limit = :creditLimit, is_active = :isActive
     WHERE customer_id = :id
  `, {
    id,
    routeId: routeId || null,
    customerCode,
    shopName,
    ownerName: ownerName || null,
    mobileNo: mobileNo || null,
    address: address || null,
    creditLimit: Number(creditLimit || 0),
    isActive: isActive || 'Y'
  }, { autoCommit: true });

  res.json({ message: 'Customer updated successfully' });
});

module.exports = { listCustomers, createCustomer, updateCustomer };
