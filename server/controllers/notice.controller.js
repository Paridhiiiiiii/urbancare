const Notice = require('../models/Notice.model');
const User = require('../models/User.model');
const { sendImportantNoticeEmail } = require('../config/email');
const { getIO } = require('../sockets');

// ─── Post Notice (Admin) ─────────────────────────────────────────────

const postNotice = async (req, res) => {
  try {
    const { title, body, isImportant, category } = req.body;

    const notice = await Notice.create({
      title,
      body,
      isImportant: isImportant || false,
      isPinned: isImportant || false, // auto-pin important notices
      category: category || 'General',
      postedBy: req.user._id,
      postedByName: req.user.name,
    });

    // Real-time broadcast to all connected clients
    const io = getIO();
    io.emit('notice:new', {
      noticeId: notice._id,
      title: notice.title,
      isImportant: notice.isImportant,
      category: notice.category,
      postedBy: req.user.name,
      createdAt: notice.createdAt,
    });

    // Email all residents if important
    if (notice.isImportant) {
      const residents = await User.find({ role: 'resident' }, 'email');
      const emails = residents.map((r) => r.email);

      // Send in background — don't await to avoid slow response
      Promise.allSettled(
        emails.map((email) =>
          sendImportantNoticeEmail({
            to: email,
            title: notice.title,
            body: notice.body,
            postedBy: req.user.name,
          })
        )
      );
    }

    res.status(201).json({ message: 'Notice posted', notice });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Get All Notices ─────────────────────────────────────────────────

const getNotices = async (req, res) => {
  try {
    const { category, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (category) filter.category = category;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Notice.countDocuments(filter);

    const notices = await Notice.find(filter)
      .sort({ isPinned: -1, isImportant: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ notices, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Toggle Pin (Admin) ──────────────────────────────────────────────

const togglePin = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) return res.status(404).json({ message: 'Notice not found' });

    notice.isPinned = !notice.isPinned;
    await notice.save();

    const io = getIO();
    io.emit('notice:pin_toggled', { noticeId: notice._id, isPinned: notice.isPinned });

    res.json({ message: `Notice ${notice.isPinned ? 'pinned' : 'unpinned'}`, notice });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Delete Notice (Admin) ───────────────────────────────────────────

const deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) return res.status(404).json({ message: 'Notice not found' });

    const io = getIO();
    io.emit('notice:deleted', { noticeId: req.params.id });

    res.json({ message: 'Notice deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { postNotice, getNotices, togglePin, deleteNotice };
