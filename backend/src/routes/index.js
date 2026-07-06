const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');

router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Apex SalesFlow API', timestamp: new Date().toISOString() });
});

router.use('/auth', require('./auth.routes'));
router.use('/dashboard', requireAuth, require('./dashboard.routes'));
router.use('/products', requireAuth, require('./product.routes'));
router.use('/customers', requireAuth, require('./customer.routes'));
router.use('/orders', requireAuth, require('./order.routes'));
router.use('/stock', requireAuth, require('./stock.routes'));
router.use('/lookup', requireAuth, require('./lookup.routes'));

module.exports = router;
