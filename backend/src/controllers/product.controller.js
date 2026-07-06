const asyncHandler = require('../utils/asyncHandler');
const { execute, isMockMode } = require('../config/db');
const mock = require('../data/mockData');

const listProducts = asyncHandler(async (req, res) => {
  if (isMockMode()) return res.json(mock.products);

  const result = await execute(`
    SELECT i.item_id, i.item_code, i.item_name, c.category_name, i.uom,
           i.trade_price, i.retail_price, i.tax_percent, i.is_active
      FROM item_mstr i
      LEFT JOIN item_category c ON c.category_id = i.category_id
     ORDER BY i.item_name
  `);
  res.json(result.rows);
});

const createProduct = asyncHandler(async (req, res) => {
  const { categoryId, itemCode, itemName, uom, tradePrice, retailPrice, taxPercent } = req.body;
  if (!itemCode || !itemName) return res.status(400).json({ message: 'Item code and item name are required' });

  if (isMockMode()) {
    return res.status(201).json({ message: 'Product saved in mock mode', itemCode, itemName });
  }

  await execute(`
    INSERT INTO item_mstr (category_id, item_code, item_name, uom, trade_price, retail_price, tax_percent)
    VALUES (:categoryId, :itemCode, :itemName, :uom, :tradePrice, :retailPrice, :taxPercent)
  `, {
    categoryId: categoryId || null,
    itemCode,
    itemName,
    uom: uom || 'PCS',
    tradePrice: Number(tradePrice || 0),
    retailPrice: Number(retailPrice || 0),
    taxPercent: Number(taxPercent || 0)
  }, { autoCommit: true });

  res.status(201).json({ message: 'Product created successfully' });
});

const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { categoryId, itemCode, itemName, uom, tradePrice, retailPrice, taxPercent, isActive } = req.body;
  if (!itemCode || !itemName) return res.status(400).json({ message: 'Item code and item name are required' });

  if (isMockMode()) {
    return res.json({ message: 'Product updated in mock mode', itemCode, itemName });
  }

  await execute(`
    UPDATE item_mstr
       SET category_id = :categoryId, item_code = :itemCode, item_name = :itemName,
           uom = :uom, trade_price = :tradePrice, retail_price = :retailPrice,
           tax_percent = :taxPercent, is_active = :isActive
     WHERE item_id = :id
  `, {
    id,
    categoryId: categoryId || null,
    itemCode,
    itemName,
    uom: uom || 'PCS',
    tradePrice: Number(tradePrice || 0),
    retailPrice: Number(retailPrice || 0),
    taxPercent: Number(taxPercent || 0),
    isActive: isActive || 'Y'
  }, { autoCommit: true });

  res.json({ message: 'Product updated successfully' });
});

module.exports = { listProducts, createProduct, updateProduct };
