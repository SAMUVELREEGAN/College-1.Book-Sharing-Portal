const express = require('express');
const review = require('../controllers/reviewController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, review.create);
router.put('/:id', protect, review.update);
router.delete('/:id', protect, review.remove);
router.get('/admin', protect, adminOnly, review.adminList);

module.exports = router;
