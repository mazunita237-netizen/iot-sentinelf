const mongoose = require('mongoose');

const accessLogSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  email: { type: String },
  action: { type: String, required: true }, // 'login', 'logout', 'unauthorized_access', 'role_change'
  resource: { type: String }, // Endpoint or UI component
  status: { type: String, enum: ['success', 'denied', 'failed'], required: true },
  ipAddress: { type: String },
  details: { type: Object } // Extra context like required permission vs provided
});

module.exports = mongoose.model('AccessLog', accessLogSchema);
