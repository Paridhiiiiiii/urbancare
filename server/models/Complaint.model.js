const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Resolved'],
    required: true,
  },
  note: {
    type: String,
    default: '',
    trim: true,
  },
  updatedBy: {
    type: String, // admin name
    required: true,
  },
  updatedById: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
}, { _id: true });

const complaintSchema = new mongoose.Schema({
  residentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  residentName: { type: String, required: true },
  residentEmail: { type: String, required: true },
  flatNumber: { type: String, default: '' },

  // ─── Complaint Details ───────────────────────────────
  category: {
    type: String,
    enum: ['Plumbing', 'Electrical', 'Cleaning', 'Security', 'Other'],
    required: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    minlength: 10,
    maxlength: 1000,
  },
  photos: [{ type: String }], // Cloudinary URLs

  // ─── Status & Priority ──────────────────────────────
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Resolved'],
    default: 'Open',
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Low',
  },
  statusHistory: [statusHistorySchema],

  // ─── AI Suggestions ─────────────────────────────────
  aiSuggestedCategory: { type: String, default: null },
  aiSuggestedPriority: { type: String, default: null },
  aiReason: { type: String, default: null },

  // ─── Overdue Tracking ───────────────────────────────
  isOverdue: { type: Boolean, default: false },
  overdueAt: { type: Date, default: null },

  // ─── Recurring Intelligence ─────────────────────────
  isRecurringFlagged: { type: Boolean, default: false },

}, { timestamps: true });

// Indexes for fast queries
complaintSchema.index({ residentId: 1 });
complaintSchema.index({ status: 1 });
complaintSchema.index({ category: 1 });
complaintSchema.index({ isOverdue: 1 });
complaintSchema.index({ isRecurringFlagged: 1 });
complaintSchema.index({ createdAt: -1 });
// Compound index for recurring detection
complaintSchema.index({ flatNumber: 1, category: 1, createdAt: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);
