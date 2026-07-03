const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/auth.middleware');
const { upload } = require('../config/cloudinary');
const { auditLog } = require('../middleware/audit.middleware');
const {
  aiSuggest, raiseComplaint, getComplaints, getComplaint,
  updateStatus, updatePriority, bulkUpdate, getDashboard, getRecurring, exportCSV
} = require('../controllers/complaint.controller');

router.post('/ai-suggest', protect, aiSuggest);
router.post('/', protect, requireRole('resident'), upload.array('photos', 5), raiseComplaint);
router.get('/dashboard', protect, requireRole('admin'), getDashboard);
router.get('/recurring', protect, requireRole('admin'), getRecurring);
router.get('/export/csv', protect, requireRole('admin'), exportCSV);
router.get('/', protect, getComplaints);
router.get('/:id', protect, getComplaint);

router.patch('/:id/status', protect, requireRole('admin'),
  auditLog('status_update', 'complaint', (req) => ({
    targetId: req.params.id,
    targetLabel: `Updated complaint status`,
    newValue: req.body.status,
  })),
  updateStatus
);

router.patch('/:id/priority', protect, requireRole('admin'),
  auditLog('priority_change', 'complaint', (req) => ({
    targetId: req.params.id,
    targetLabel: `Changed complaint priority`,
    newValue: req.body.priority,
  })),
  updatePriority
);

router.patch('/bulk', protect, requireRole('admin'),
  auditLog('bulk_update', 'complaint', (req) => ({
    targetLabel: `Bulk updated ${req.body.complaintIds?.length} complaints`,
    newValue: req.body.status || req.body.priority,
  })),
  bulkUpdate
);

module.exports = router;