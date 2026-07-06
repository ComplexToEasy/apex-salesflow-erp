const router = require('express').Router();
const { listCustomers, createCustomer, updateCustomer } = require('../controllers/customer.controller');
router.get('/', listCustomers);
router.post('/', createCustomer);
router.put('/:id', updateCustomer);
module.exports = router;
