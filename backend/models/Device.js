const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  deviceId: { type: String, required: true, unique: true },
  qrCode: { type: String },
  serialNumber: { type: String },
  firmwareVersion: { type: String, default: '1.0.0' },
  hardwareVersion: { type: String, default: 'ESP32-WROOM-32' },
  signalStrength: { type: Number }, // dBm or percentage
  batteryLevel: { type: Number }, // 0-100%
  lastSeen: { type: Date, default: Date.now },
  gpsLat: { type: Number },
  gpsLng: { type: Number },
  assignmentStatus: { 
    type: String, 
    enum: ['UNASSIGNED', 'PROVISIONING', 'ASSIGNED'], 
    default: 'UNASSIGNED' 
  },
  activationStatus: {
    type: String,
    enum: ['INACTIVE', 'ACTIVE', 'OFFLINE', 'FAULT', 'SIMULATION'],
    default: 'INACTIVE'
  },
  
  // Legacy compatibility fields
  assignedTransformer: { type: String, default: 'null' },
  wifi: { type: Boolean, default: false },
  mqtt: { type: Boolean, default: false },
  uptime: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.models.Device || mongoose.model('Device', deviceSchema);
