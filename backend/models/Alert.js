const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
  },
  transformer_id: {
    type: String,
    required: true,
  },
  type: {
    type: String, // e.g., 'temperature', 'current', 'oilLevel', 'voltage'
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  severity: {
    type: String,
    enum: ['warning', 'danger', 'critical'],
    required: true,
  },
  resolved: {
    type: Boolean,
    default: false,
  },
});

alertSchema.index({ transformer_id: 1, timestamp: -1 });

module.exports = mongoose.model('Alert', alertSchema);
