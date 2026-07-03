const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/auth.middleware');
const { postNotice, getNotices, togglePin, deleteNotice } = require('../controllers/notice.controller');
const { auditLog } = require('../middleware/audit.middleware');

router.post('/', protect, requireRole('admin'),
  auditLog('notice_post', 'notice', (req, data) => ({
    targetId: data.notice?._id,
    targetLabel: `Posted notice: "${data.notice?.title}"`,
    newValue: data.notice?.title,
  })),
  postNotice
);

router.get('/', protect, getNotices);

router.patch('/:id/pin', protect, requireRole('admin'),
  auditLog('notice_pin', 'notice', (req) => ({
    targetId: req.params.id,
    targetLabel: `Toggled pin on notice`,
  })),
  togglePin
);

router.delete('/:id', protect, requireRole('admin'),
  auditLog('notice_delete', 'notice', (req) => ({
    targetId: req.params.id,
    targetLabel: `Deleted notice`,
  })),
  deleteNotice
);

module.exports = router;