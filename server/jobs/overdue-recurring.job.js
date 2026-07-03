const cron = require('node-cron');
const Complaint = require('../models/Complaint.model');
const User = require('../models/User.model');
const { Config } = require('../models/Config.model');
const { sendRecurringAlertEmail } = require('../config/email');
const { getIO } = require('../sockets');

const runOverdueAndRecurringJob = async () => {
  console.log('⏰ Running overdue + recurring detection job...');

  try {
    // ── 1. Overdue Detection ──────────────────────────────────────
    const overdueDays = await Config.get('overdue_days_threshold', 3);
    const cutoff = new Date(Date.now() - overdueDays * 24 * 60 * 60 * 1000);

    const newlyOverdue = await Complaint.updateMany(
      {
        status: { $in: ['Open', 'In Progress'] },
        createdAt: { $lt: cutoff },
        isOverdue: false,
      },
      { $set: { isOverdue: true, overdueAt: new Date() } }
    );

    if (newlyOverdue.modifiedCount > 0) {
      console.log(`🔴 Flagged ${newlyOverdue.modifiedCount} complaints as overdue`);

      try {
        const io = getIO();
        io.to('room:admin').emit('complaint:overdue_flagged', {
          count: newlyOverdue.modifiedCount,
          timestamp: new Date(),
        });
      } catch (_) {}
    }

    // ── 2. Recurring Complaint Detection ─────────────────────────
    const recurringThreshold = await Config.get('recurring_complaint_threshold', 3);
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const recurringGroups = await Complaint.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
          flatNumber: { $nin: ['', null] },
        },
      },
      {
        $group: {
          _id: { flatNumber: '$flatNumber', category: '$category' },
          count: { $sum: 1 },
          complaintIds: { $push: '$_id' },
        },
      },
      { $match: { count: { $gte: recurringThreshold } } },
    ]);

    for (const group of recurringGroups) {
      const { flatNumber, category } = group._id;

      // Flag complaints
      await Complaint.updateMany(
        { _id: { $in: group.complaintIds }, isRecurringFlagged: false },
        { $set: { isRecurringFlagged: true } }
      );

      // Notify admin via socket
      try {
        const io = getIO();
        io.to('room:admin').emit('complaint:recurring_alert', {
          flatNumber,
          category,
          count: group.count,
          threshold: recurringThreshold,
        });
      } catch (_) {}

      // Email admin
      const admins = await User.find({ role: 'admin' }, 'email');
      for (const admin of admins) {
        await sendRecurringAlertEmail({
          to: admin.email,
          flatNumber,
          category,
          count: group.count,
          threshold: recurringThreshold,
        });
      }

      console.log(`🔁 Recurring alert: Flat ${flatNumber} / ${category} (${group.count} complaints)`);
    }

    console.log('✅ Overdue + recurring job complete');
  } catch (err) {
    console.error('❌ Cron job error:', err.message);
  }
};

const startCronJobs = () => {
  // Every 6 hours
  cron.schedule('0 */6 * * *', runOverdueAndRecurringJob);
  console.log('✅ Cron jobs scheduled (every 6 hours)');

  // Run once on startup for immediate detection
  setTimeout(runOverdueAndRecurringJob, 5000);
};

module.exports = { startCronJobs };
