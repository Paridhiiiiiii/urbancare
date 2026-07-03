const router = require('express').Router();
const { protect, requireRole } = require('../middleware/auth.middleware');
const { getConfig, updateOverdueDays, updateRecurringThreshold } = require('../controllers/config.controller');

router.get('/', protect, getConfig);
router.patch('/overdue-days', protect, requireRole('admin'), updateOverdueDays);
router.patch('/recurring-threshold', protect, requireRole('admin'), updateRecurringThreshold);

module.exports = router;
