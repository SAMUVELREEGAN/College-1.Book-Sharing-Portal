const express = require('express');
const wishlist = require('../controllers/wishlistController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, wishlist.list);
router.post('/', protect, wishlist.add);
router.get('/check/:bookId', protect, wishlist.check);
router.delete('/:bookId', protect, wishlist.remove);

module.exports = router;
