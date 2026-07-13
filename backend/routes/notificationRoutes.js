const express = require('express');
const notification = require('../controllers/notificationController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, notification.list);
router.patch('/:id/read', protect, notification.markRead);
router.post('/broadcast', protect, adminOnly, notification.broadcast);

module.exports = router;
