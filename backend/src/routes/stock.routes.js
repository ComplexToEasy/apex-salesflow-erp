const router = require('express').Router();
const { listStock, adjustStock } = require('../controllers/stock.controller');
router.get('/', listStock);
router.post('/adjust', adjustStock);
module.exports = router;
