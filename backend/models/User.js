const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role'
  },
  status: {
    type: String,
    enum: ['active', 'suspended', 'pending'],
    default: 'active'
  },
  permissions: [{
    type: String // Optional direct permission overrides
  }],
  assignedAssets: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transformer'
  }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
