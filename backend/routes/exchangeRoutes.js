const express = require('express');
const exchange = require('../controllers/exchangeController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, exchange.create);
router.get('/mine', protect, exchange.myExchanges);
router.get('/admin', protect, adminOnly, exchange.adminList);
router.patch('/:id', protect, exchange.updateStatus);

module.exports = router;
