const mongoose = require('mongoose');

const deviceAssignmentSchema = new mongoose.Schema({
  transformerId: { type: String, required: true },
  deviceId: { type: String, required: true },
  assignedAt: { type: Date, default: Date.now },
  assignedBy: { type: String, default: 'System' },
  verificationStatus: { 
    type: String, 
    enum: ['PENDING', 'VERIFIED', 'REJECTED'], 
    default: 'VERIFIED' 
  },
  unassignedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.models.DeviceAssignment || mongoose.model('DeviceAssignment', deviceAssignmentSchema);
