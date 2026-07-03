const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  actorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  actorName: { type: String, required: true },
  actorRole: { type: String, required: true },

  action: {
    type: String,
    enum: [
      'status_update',
      'priority_change',
      'notice_post',
      'notice_delete',
      'notice_pin',
      'complaint_resolve',
      'bulk_update',
      'config_update',
    ],
    required: true,
  },

  targetId: { type: String, default: null },
  targetType: {
    type: String,
    enum: ['complaint', 'notice', 'config'],
    default: null,
  },
  targetLabel: { type: String, default: '' }, // human-readable description

  previousValue: { type: mongoose.Schema.Types.Mixed, default: null },
  newValue: { type: mongoose.Schema.Types.Mixed, default: null },

  ipAddress: { type: String, default: 'unknown' },
  userAgent: { type: String, default: '' },

}, { timestamps: true });

auditLogSchema.index({ actorId: 1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
