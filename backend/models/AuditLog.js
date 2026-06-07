const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  action: {
    type: String,
    required: true, // e.g., 'DB_SHARD_COLLECTION', 'DB_TIMESERIES_CONVERSION', 'INDEX_CREATED'
  },
  status: {
    type: String,
    enum: ['PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'EXECUTED', 'FAILED'],
    default: 'PENDING_APPROVAL'
  },
  riskScore: {
    type: Number, // 0-100
    required: true
  },
  metricSnapshot: {
    type: Object, // Stores the state of the DB when the action was recommended
    required: true
  },
  decisionReason: {
    type: String, // E.g., 'Collection append ratio > 90%, suitable for TS conversion'
  },
  triggeredRule: {
    type: String,
  },
  requestedBy: {
    type: String,
    default: 'SYSTEM_INTELLIGENCE'
  },
  approvedBy: {
    type: String, // email or user ID of the admin who approved
  },
  approvalDate: {
    type: Date
  },
  executionLogs: {
    type: [String]
  }
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
