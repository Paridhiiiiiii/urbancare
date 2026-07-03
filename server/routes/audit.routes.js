const router = require('express').Router();
const { protect, requireRole } = require('../middleware/auth.middleware');
const { getAuditLogs, exportAuditCSV } = require('../controllers/audit.controller');

router.get('/', protect, requireRole('admin'), getAuditLogs);
router.get('/export', protect, requireRole('admin'), exportAuditCSV);

module.exports = router;
