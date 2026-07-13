const express = require('express');
const admin = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/categories', admin.listCategories);
router.post('/categories', protect, adminOnly, admin.createCategory);
router.put('/categories/:id', protect, adminOnly, admin.updateCategory);
router.delete('/categories/:id', protect, adminOnly, admin.deleteCategory);

router.get('/settings', admin.getSettings);
router.put(
  '/settings',
  protect,
  adminOnly,
  upload.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'banner', maxCount: 1 },
  ]),
  admin.updateSettings
);

router.get('/dashboard', protect, adminOnly, admin.adminDashboard);
router.get('/export', protect, adminOnly, admin.exportReport);

router.post('/reports', protect, admin.createReport);
router.get('/reports', protect, adminOnly, admin.listReports);
router.patch('/reports/:id', protect, adminOnly, admin.updateReport);

module.exports = router;
