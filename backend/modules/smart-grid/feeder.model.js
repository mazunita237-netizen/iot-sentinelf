const mongoose = require('mongoose');

const feederSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  substationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Substation', required: true, index: true },
  maxLoadKW: { type: Number },
  status: {
    type: String,
    enum: ['ACTIVE', 'INACTIVE', 'FAULT'],
    default: 'ACTIVE'
  }
}, { timestamps: true });

module.exports = mongoose.model('Feeder', feederSchema);
