const AuditLog = require('../models/AuditLog.model');
const { Parser } = require('json2csv');

const getAuditLogs = async (req, res) => {
  try {
    const { action, page = 1, limit = 30 } = req.query;
    const filter = {};
    if (action) filter.action = action;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await AuditLog.countDocuments(filter);

    const logs = await AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('actorId', 'name role');

    res.json({ logs, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const exportAuditCSV = async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(500).lean();

    const fields = [
      { label: 'Actor', value: 'actorName' },
      { label: 'Role', value: 'actorRole' },
      { label: 'Action', value: 'action' },
      { label: 'Target', value: 'targetLabel' },
      { label: 'Previous', value: 'previousValue' },
      { label: 'New Value', value: 'newValue' },
      { label: 'IP', value: 'ipAddress' },
      { label: 'Timestamp', value: 'createdAt' },
    ];

    const parser = new Parser({ fields });
    const csv = parser.parse(logs);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=audit-log.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAuditLogs, exportAuditCSV };
