const express = require('express');
const { body } = require('express-validator');
const auth = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
  ],
  auth.register
);
router.post(
  '/login',
  [body('email').isEmail(), body('password').notEmpty()],
  auth.login
);
router.get('/me', protect, auth.me);
router.post('/logout', protect, auth.logout);
router.put('/change-password', protect, auth.changePassword);
router.post('/forgot-password', auth.forgotPassword);
router.post('/reset-password', auth.resetPassword);

module.exports = router;
