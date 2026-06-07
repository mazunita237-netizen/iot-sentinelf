const mongoose = require('mongoose');

const transformerSchema = new mongoose.Schema({
  transformerCode: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    unique: true
  },
  
  // Relational Grid Hierarchy
  regionId: { type: String, required: true, index: true },
  substationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Substation', required: true, index: true },
  feederId: { type: mongoose.Schema.Types.ObjectId, ref: 'Feeder', required: true, index: true },

  // GIS Data
  geoLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      default: [11.5021, 3.8480] // Default Cameroon coords
    }
  },

  // Technical Specs
  capacityKVA: { type: Number },
  voltageRating: { type: String },
  firmwareVersion: { type: String, default: '1.0.0' },

  // Communication
  mqttTopic: { type: String, required: true },
  heartbeatInterval: { type: Number, default: 30000 }, // ms

  // Lifecycle & Status
  status: {
    type: String,
    enum: ['ONLINE', 'OFFLINE', 'WARNING', 'FAULT', 'MAINTENANCE', 'DECOMMISSIONED'],
    default: 'OFFLINE',
    index: true
  },
  lastSeen: { type: Date, default: null },

  // Digital Twin Health
  healthScore: { type: Number, default: 100 },
  faultProbability: { type: Number, default: 0 },
  
  isDeleted: { type: Boolean, default: false }
}, { 
  timestamps: true 
});

// GeoSpatial Index for GIS Queries
transformerSchema.index({ geoLocation: '2dsphere' });

module.exports = mongoose.models.Transformer || mongoose.model('Transformer', transformerSchema);
