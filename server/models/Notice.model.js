const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: 120,
  },
  body: {
    type: String,
    required: [true, 'Body is required'],
    trim: true,
    maxlength: 2000,
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  postedByName: { type: String, required: true },
  isImportant: { type: Boolean, default: false },
  isPinned: { type: Boolean, default: false },
  category: {
    type: String,
    enum: ['General', 'Maintenance', 'Event', 'Emergency', 'Billing'],
    default: 'General',
  },
}, { timestamps: true });

// Pinned + important first, then newest
noticeSchema.index({ isPinned: -1, isImportant: -1, createdAt: -1 });

module.exports = mongoose.model('Notice', noticeSchema);
