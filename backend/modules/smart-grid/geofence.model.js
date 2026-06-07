const mongoose = require('mongoose');

const geofenceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['circle', 'polygon', 'restricted_zone', 'maintenance_zone'],
    required: true
  },
  geometry: {
    // GeoJSON format for the boundary
    type: {
      type: String,
      enum: ['Polygon', 'Point'], // Point used for Circle centers
      required: true
    },
    coordinates: {
      type: mongoose.Schema.Types.Mixed, // Can be Array of Array (Polygon) or Array (Point)
      required: true
    }
  },
  radius: {
    type: Number, // Used only if type is 'circle', radius in meters
  },
  color: {
    type: String,
    default: '#8b5cf6' // brand-purple
  },
  active: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

// Ensure proper indexing for 2dsphere queries
geofenceSchema.index({ geometry: '2dsphere' });

module.exports = mongoose.model('Geofence', geofenceSchema);
