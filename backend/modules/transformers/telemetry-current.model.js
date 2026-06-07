const mongoose = require('mongoose');

const telemetryCurrentSchema = new mongoose.Schema({
  transformerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Transformer', 
    required: true,
    unique: true, // Only ONE current document per transformer
    index: true 
  },
  voltage: { type: Number, default: 0 },
  current: { type: Number, default: 0 },
  loadKW: { type: Number, default: 0 },
  temperature: { type: Number, default: 0 },
  oilLevel: { type: Number, default: 100 },
  timestamp: { type: Date, default: Date.now, index: true }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('TelemetryCurrent', telemetryCurrentSchema);
