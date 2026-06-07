const mongoose = require('mongoose');

const substationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  regionId: { type: String, required: true, index: true },
  capacityMVA: { type: Number },
  status: {
    type: String,
    enum: ['ONLINE', 'OFFLINE', 'MAINTENANCE', 'FAULT'],
    default: 'ONLINE'
  },
  geoLocation: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true, default: [11.5021, 3.8480] }
  }
}, { timestamps: true });

substationSchema.index({ geoLocation: '2dsphere' });

module.exports = mongoose.model('Substation', substationSchema);
