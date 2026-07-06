const router = require('express').Router();
const { listOrders, createOrder } = require('../controllers/order.controller');
router.get('/', listOrders);
router.post('/', createOrder);
module.exports = router;
