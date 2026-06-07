const mongoose = require('mongoose');

const transformerSchema = new mongoose.Schema({
  transformer_id: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
    unique: true,
  },
  location: {
    type: String,
    default: 'Unknown',
  },
  region: {
    type: String,
    enum: ['Centre', 'Littoral', 'North', 'Far North', 'South', 'East', 'West', 'North West', 'South West', 'Adamawa', 'Unknown'],
    default: 'Unknown'
  },
  geoLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [11.5021, 3.8480]
    }
  },
  status: {
    type: String,
    enum: ['online', 'offline', 'warning', 'critical', 'pending'],
    default: 'offline',
  },
  lastActive: {
    type: Date,
    default: Date.now,
  },
  lastMaintenanceDate: {
    type: Date,
    default: Date.now
  },
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    reason: String
  }],
  healthScore: {
    type: Number,
    default: 100,
  },
  capacity: { type: Number },
  voltageRating: { type: String },
  currentThreshold: { type: Number },
  temperatureThreshold: { type: Number },
  oilMonitoringEnabled: { type: Boolean, default: false },
  firmwareVersion: { type: String },
  mqttTopic: { type: String },
  aiReady: {
    anomalyDetectionReady: { type: Boolean, default: true },
    predictiveMaintenanceEnabled: { type: Boolean, default: false },
    riskAnalysisScore: { type: Number, default: 0 }
  }
}, { timestamps: true });

module.exports = mongoose.models.Transformer || mongoose.model('Transformer', transformerSchema);
