const mongoose = require('mongoose');

const transformerSchema = new mongoose.Schema({
  transformer_id: { type: String, required: true, unique: true }, // Legacy ID support
  transformerCode: { type: String, unique: true },
  name: { type: String, required: true }, // Or transformerName
  capacityKVA: { type: Number },
  latitude: { type: Number },
  longitude: { type: Number },
  feeder: { type: String },
  substation: { type: String },
  region: { type: String, default: 'Unknown' },
  installationDate: { type: Date },
  status: { 
    type: String, 
    enum: ['PENDING_IOT', 'ACTIVE', 'OFFLINE', 'FAULT', 'WARNING', 'CRITICAL'],
    default: 'PENDING_IOT' 
  },
  assignedDeviceId: { type: String, default: null },
  
  // Legacy / Contextual fields preserved for existing dashboard features
  location: { type: String, default: 'Unknown' },
  healthScore: { type: Number, default: 100 },
  lastActive: { type: Date },
  lastMaintenanceDate: { type: Date },
  aiReady: {
    anomalyDetectionReady: { type: Boolean, default: true },
    predictiveMaintenanceEnabled: { type: Boolean, default: false },
    riskAnalysisScore: { type: Number, default: 0 }
  }
}, { timestamps: true });

module.exports = mongoose.models.Transformer || mongoose.model('Transformer', transformerSchema);
