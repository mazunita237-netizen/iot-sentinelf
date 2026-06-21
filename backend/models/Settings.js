const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  smsEnabled: {
    type: Boolean,
    default: false,
  },
  emailEnabled: {
    type: Boolean,
    default: false,
  },
  minSeverity: {
    type: String,
    enum: ['warning', 'danger', 'critical'],
    default: 'danger',
  },
  alertPhone: {
    type: String,
    default: '',
  },
  alertEmail: {
    type: String,
    default: '',
  },
  twilioAccountSid: {
    type: String,
    default: '',
  },
  twilioAuthToken: {
    type: String,
    default: '',
  },
  twilioPhoneNumber: {
    type: String,
    default: '',
  },
  emailUser: {
    type: String,
    default: '',
  },
  emailPass: {
    type: String,
    default: '',
  },
  cooldowns: {
    temperature: { type: Number, default: 5 },
    oilLevel: { type: Number, default: 5 },
    current: { type: Number, default: 5 },
    voltage: { type: Number, default: 5 },
    offline: { type: Number, default: 5 },
  },
  recipients: [{
    type: { type: String, enum: ['sms', 'email'], required: true },
    value: { type: String, required: true },
    enabled: { type: Boolean, default: true }
  }],
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
