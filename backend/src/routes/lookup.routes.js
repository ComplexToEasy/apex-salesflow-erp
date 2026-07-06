const router = require('express').Router();
const { listCategories, listRoutes, listSalesmen, listItems, listCustomers } = require('../controllers/lookup.controller');
router.get('/categories', listCategories);
router.get('/routes', listRoutes);
router.get('/salesmen', listSalesmen);
router.get('/items', listItems);
router.get('/customers', listCustomers);
module.exports = router;
