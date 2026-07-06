const router = require('express').Router();
const { listProducts, createProduct, updateProduct } = require('../controllers/product.controller');
router.get('/', listProducts);
router.post('/', createProduct);
router.put('/:id', updateProduct);
module.exports = router;
