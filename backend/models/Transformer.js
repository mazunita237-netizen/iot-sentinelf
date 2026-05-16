const mongoose = require('mongoose');

const transformerSchema = new mongoose.Schema({
  transformer_id: {
    type: String,
    required: true,
    unique: true,
  },
  location: {
    type: String,
    default: 'Unknown',
  },
  status: {
    type: String,
    enum: ['online', 'offline', 'warning', 'critical'],
    default: 'offline',
  },
  lastActive: {
    type: Date,
    default: Date.now,
  },
  healthScore: {
    type: Number,
    default: 100,
  },
}, { timestamps: true });

module.exports = mongoose.model('Transformer', transformerSchema);
