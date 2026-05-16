const mongoose = require('mongoose');

const telemetrySchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
  },
  transformer_id: {
    type: String,
    required: true,
  },
  temperature: {
    type: Number,
    required: true,
  },
  voltage: {
    type: Number,
    required: true,
  },
  current: {
    type: Number,
    required: true,
  },
  oilLevel: {
    type: Number,
    required: true,
  },
  alarms: {
    type: [String],
    default: [],
  },
  healthScore: {
    type: Number,
  },
});

telemetrySchema.index({ transformer_id: 1, timestamp: -1 });

module.exports = mongoose.model('Telemetry', telemetrySchema);
