const express = require('express');
const user = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/dashboard', protect, user.dashboardStats);
router.get('/profile', protect, user.getProfile);
router.get('/profile/:id', protect, user.getProfile);
router.put('/profile', protect, upload.single('avatar'), user.updateProfile);

router.get('/', protect, adminOnly, user.listUsers);
router.put('/:id', protect, adminOnly, user.updateUserAdmin);
router.delete('/:id', protect, adminOnly, user.deleteUser);

module.exports = router;
