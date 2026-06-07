const mongoose = require('mongoose');

const telemetryHistorySchema = new mongoose.Schema({
  transformerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Transformer', 
    required: true,
    index: true 
  },
  voltage: { type: Number, required: true },
  current: { type: Number, required: true },
  loadKW: { type: Number, required: true },
  temperature: { type: Number, required: true },
  oilLevel: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now, index: true }
}, { 
  timestamps: false // Manual timestamps mapped to reading time
});

// Compound index for querying a specific transformer's history sorted by time
telemetryHistorySchema.index({ transformerId: 1, timestamp: -1 });

module.exports = mongoose.model('TelemetryHistory', telemetryHistorySchema);
