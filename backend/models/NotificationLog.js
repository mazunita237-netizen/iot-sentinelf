const mongoose = require('mongoose');

const notificationLogSchema = new mongoose.Schema({
  transformer_id: {
    type: String,
    required: true,
  },
  alertType: {
    type: String,
    required: true,
  },
  alertSeverity: {
    type: String,
    enum: ['warning', 'danger', 'critical'],
    required: true,
  },
  channel: {
    type: String,
    enum: ['sms', 'email'],
    required: true,
  },
  recipient: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['sent', 'failed', 'pending'],
    default: 'pending',
  },
  providerResponse: {
    type: String,
    default: '',
  },
  retryCount: {
    type: Number,
    default: 0,
  },
  maxRetries: {
    type: Number,
    default: 3,
  },
  sentAt: {
    type: Date,
    default: Date.now,
  },
  deliveredAt: {
    type: Date,
  },
  errorMessage: {
    type: String,
    default: '',
  },
}, { timestamps: true });

notificationLogSchema.index({ transformer_id: 1, alertType: 1, sentAt: -1 });

module.exports = mongoose.model('NotificationLog', notificationLogSchema);
