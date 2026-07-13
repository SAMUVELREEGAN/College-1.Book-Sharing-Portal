const express = require('express');
const book = require('../controllers/bookController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', (req, res, next) => {
  // optional auth for mine filter
  const header = req.headers.authorization;
  if (header) return protect(req, res, () => book.getBooks(req, res, next));
  return book.getBooks(req, res, next);
});
router.get('/admin/all', protect, adminOnly, book.adminAllBooks);
router.get('/:id', (req, res, next) => {
  const header = req.headers.authorization;
  if (header) return protect(req, res, () => book.getBook(req, res, next));
  return book.getBook(req, res, next);
});
router.post('/', protect, upload.array('images', 5), book.createBook);
router.put('/:id', protect, upload.array('images', 5), book.updateBook);
router.delete('/:id', protect, book.deleteBook);

module.exports = router;
