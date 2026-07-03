const { Config } = require('../models/Config.model');

const getConfig = async (req, res) => {
  try {
    const [overdueDays, recurringThreshold] = await Promise.all([
      Config.get('overdue_days_threshold', 3),
      Config.get('recurring_complaint_threshold', 3),
    ]);
    res.json({ overdueDays, recurringThreshold });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateOverdueDays = async (req, res) => {
  try {
    const { days } = req.body;
    if (!days || days < 1 || days > 30) {
      return res.status(400).json({ message: 'Days must be between 1 and 30' });
    }
    await Config.set('overdue_days_threshold', Number(days));
    res.json({ message: 'Overdue threshold updated', days: Number(days) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateRecurringThreshold = async (req, res) => {
  try {
    const { threshold } = req.body;
    if (!threshold || threshold < 2 || threshold > 10) {
      return res.status(400).json({ message: 'Threshold must be between 2 and 10' });
    }
    await Config.set('recurring_complaint_threshold', Number(threshold));
    res.json({ message: 'Recurring threshold updated', threshold: Number(threshold) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getConfig, updateOverdueDays, updateRecurringThreshold };
