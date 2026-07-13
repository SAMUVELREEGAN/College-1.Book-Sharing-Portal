const express = require('express');
const message = require('../controllers/messageController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/conversations', protect, message.conversations);
router.get('/:userId', protect, message.thread);
router.post('/', protect, upload.single('image'), message.send);

module.exports = router;
