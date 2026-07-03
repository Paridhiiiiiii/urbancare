const mongoose = require('mongoose');

const configSchema = new mongoose.Schema({
  key: { type: String, unique: true, required: true },
  value: { type: mongoose.Schema.Types.Mixed, required: true },
  description: { type: String, default: '' },
}, { timestamps: true });

configSchema.statics.get = async function (key, defaultValue = null) {
  const doc = await this.findOne({ key });
  return doc ? doc.value : defaultValue;
};

configSchema.statics.set = async function (key, value, description = '') {
  return this.findOneAndUpdate(
    { key },
    { $set: { value, description } },
    { upsert: true, returnDocument: 'after' }
  );
};

const Config = mongoose.model('Config', configSchema);

const seedDefaults = async () => {
  try {
    await Config.set('overdue_days_threshold', 3, 'Days before a complaint is marked overdue');
    await Config.set('recurring_complaint_threshold', 3, 'Recurring complaint threshold');
  } catch (err) {
    console.error('Seed error:', err.message);
  }
};

module.exports = { Config, seedDefaults };