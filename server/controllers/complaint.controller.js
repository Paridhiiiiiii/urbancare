const Complaint = require('../models/Complaint.model');
const User = require('../models/User.model');
const { Config } = require('../models/Config.model');
const { suggestComplaintDetails } = require('../config/gemini');
const { sendStatusUpdateEmail } = require('../config/email');
const { getIO } = require('../sockets');
const { Parser } = require('json2csv');

// ─── AI Suggest ──────────────────────────────────────────────────────

const aiSuggest = async (req, res) => {
  try {
    const { description } = req.body;
    if (!description || description.trim().length < 10) {
      return res.status(400).json({ message: 'Description too short for AI analysis' });
    }
    const suggestion = await suggestComplaintDetails(description);
    res.json({ suggestion });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Raise Complaint ─────────────────────────────────────────────────

const raiseComplaint = async (req, res) => {
  try {
    const { category, description, aiSuggestedCategory, aiSuggestedPriority, aiReason } = req.body;

    const photos = req.files ? req.files.map((f) => f.path) : [];

    const complaint = await Complaint.create({
      residentId: req.user._id,
      residentName: req.user.name,
      residentEmail: req.user.email,
      flatNumber: req.user.flatNumber,
      category,
      description,
      photos,
      aiSuggestedCategory: aiSuggestedCategory || null,
      aiSuggestedPriority: aiSuggestedPriority || null,
      aiReason: aiReason || null,
      statusHistory: [{
        status: 'Open',
        note: 'Complaint raised by resident',
        updatedBy: req.user.name,
        updatedById: req.user._id,
      }],
    });

    // Real-time: notify admin room
    const io = getIO();
    io.to('room:admin').emit('complaint:new', {
      complaintId: complaint._id,
      residentName: req.user.name,
      flatNumber: req.user.flatNumber,
      category: complaint.category,
      createdAt: complaint.createdAt,
    });

    res.status(201).json({ message: 'Complaint raised successfully', complaint });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Get Complaints ──────────────────────────────────────────────────

const getComplaints = async (req, res) => {
  try {
    const { status, category, priority, isOverdue, isRecurring, page = 1, limit = 20 } = req.query;

    const filter = {};

    // Residents see only their own
    if (req.user.role === 'resident') {
      filter.residentId = req.user._id;
    }

    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (isOverdue === 'true') filter.isOverdue = true;
    if (isRecurring === 'true') filter.isRecurringFlagged = true;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Complaint.countDocuments(filter);

    const complaints = await Complaint.find(filter)
      .sort({ isOverdue: -1, createdAt: -1 }) // overdue first
      .skip(skip)
      .limit(Number(limit))
      .populate('residentId', 'name email flatNumber');

    res.json({
      complaints,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit),
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Get Single Complaint ────────────────────────────────────────────

const getComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('residentId', 'name email flatNumber phone');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Residents can only view their own
    if (req.user.role === 'resident' &&
        complaint.residentId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ complaint });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Update Status (Admin) ───────────────────────────────────────────

const updateStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const validStatuses = ['Open', 'In Progress', 'Resolved'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    const previousStatus = complaint.status;

    complaint.status = status;
    complaint.statusHistory.push({
      status,
      note: note || '',
      updatedBy: req.user.name,
      updatedById: req.user._id,
    });

    // If resolved, clear overdue flag
    if (status === 'Resolved') {
      complaint.isOverdue = false;
    }

    await complaint.save();

    // ── Real-time: notify resident ──
    const io = getIO();
    io.to(`resident:${complaint.residentId.toString()}`).emit('complaint:status_updated', {
      complaintId: complaint._id,
      newStatus: status,
      note: note || '',
      updatedBy: req.user.name,
      timestamp: new Date(),
    });

    // ── Email notification ──
    const resident = await User.findById(complaint.residentId);
    if (resident) {
      await sendStatusUpdateEmail({
        to: resident.email,
        residentName: resident.name,
        complaintId: complaint._id.toString().slice(-6).toUpperCase(),
        category: complaint.category,
        oldStatus: previousStatus,
        newStatus: status,
        note: note || '',
      });
    }

    res.json({ message: 'Status updated', complaint });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Update Priority (Admin) ─────────────────────────────────────────

const updatePriority = async (req, res) => {
  try {
    const { priority } = req.body;
    const validPriorities = ['Low', 'Medium', 'High'];

    if (!validPriorities.includes(priority)) {
      return res.status(400).json({ message: 'Invalid priority' });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { priority },
      { new: true }
    );

    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    // Real-time update
    const io = getIO();
    io.to('room:admin').emit('complaint:priority_updated', {
      complaintId: complaint._id,
      priority,
    });

    res.json({ message: 'Priority updated', complaint });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Bulk Update (Admin) ─────────────────────────────────────────────

const bulkUpdate = async (req, res) => {
  try {
    const { complaintIds, status, priority } = req.body;

    if (!complaintIds || !Array.isArray(complaintIds) || complaintIds.length === 0) {
      return res.status(400).json({ message: 'complaintIds array required' });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;

    const result = await Complaint.updateMany(
      { _id: { $in: complaintIds } },
      { $set: updateData }
    );

    const io = getIO();
    io.to('room:admin').emit('complaint:bulk_updated', { complaintIds, updateData });

    res.json({
      message: `Updated ${result.modifiedCount} complaints`,
      modifiedCount: result.modifiedCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Dashboard Stats (Admin) ─────────────────────────────────────────

const getDashboard = async (req, res) => {
  try {
    const [byStatus, byCategory, overdueCount, weeklyTrend, recurringCount] = await Promise.all([
      // By status
      Complaint.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      // By category
      Complaint.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      // Overdue count
      Complaint.countDocuments({ isOverdue: true }),
      // Weekly trend (last 7 weeks)
      Complaint.aggregate([
        {
          $group: {
            _id: { $week: '$createdAt' },
            count: { $sum: 1 },
            week: { $first: '$createdAt' }
          }
        },
        { $sort: { '_id': 1 } },
        { $limit: 7 }
      ]),
      // Recurring count
      Complaint.countDocuments({ isRecurringFlagged: true }),
    ]);

    res.json({
      byStatus,
      byCategory,
      overdueCount,
      weeklyTrend,
      recurringCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Recurring Complaints (Admin) ────────────────────────────────────

const getRecurring = async (req, res) => {
  try {
    const recurring = await Complaint.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
          flatNumber: { $ne: '' }
        }
      },
      {
        $group: {
          _id: { flatNumber: '$flatNumber', category: '$category' },
          count: { $sum: 1 },
          complaints: { $push: { id: '$_id', status: '$status', createdAt: '$createdAt' } }
        }
      },
      { $match: { count: { $gte: 2 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({ recurring });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── CSV Export (Admin) ──────────────────────────────────────────────

const exportCSV = async (req, res) => {
  try {
    const { status, category, priority } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;

    const complaints = await Complaint.find(filter)
      .sort({ createdAt: -1 })
      .limit(1000)
      .lean();

    const fields = [
      { label: 'ID', value: '_id' },
      { label: 'Resident', value: 'residentName' },
      { label: 'Email', value: 'residentEmail' },
      { label: 'Flat', value: 'flatNumber' },
      { label: 'Category', value: 'category' },
      { label: 'Priority', value: 'priority' },
      { label: 'Status', value: 'status' },
      { label: 'Is Overdue', value: 'isOverdue' },
      { label: 'Description', value: 'description' },
      { label: 'Created At', value: 'createdAt' },
    ];

    const parser = new Parser({ fields });
    const csv = parser.parse(complaints);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=complaints-export.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  aiSuggest,
  raiseComplaint,
  getComplaints,
  getComplaint,
  updateStatus,
  updatePriority,
  bulkUpdate,
  getDashboard,
  getRecurring,
  exportCSV,
};
