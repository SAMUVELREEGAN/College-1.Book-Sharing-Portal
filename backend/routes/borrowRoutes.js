const express = require('express');
const borrow = require('../controllers/borrowController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, borrow.create);
router.get('/mine', protect, borrow.myRequests);
router.get('/admin', protect, adminOnly, borrow.adminList);
router.patch('/:id', protect, borrow.updateStatus);

module.exports = router;
