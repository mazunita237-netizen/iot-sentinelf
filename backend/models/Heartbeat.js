const mongoose = require('mongoose');

const heartbeatSchema = new mongoose.Schema({
  deviceId: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  online: { type: Boolean, default: true },
  battery: { type: Number },
  signal: { type: Number }
}, { timestamps: true });

// Optional: Add TTL index to automatically purge old heartbeats if data gets too large
// heartbeatSchema.index({ timestamp: 1 }, { expireAfterSeconds: 604800 }); // 7 days

module.exports = mongoose.models.Heartbeat || mongoose.model('Heartbeat', heartbeatSchema);
