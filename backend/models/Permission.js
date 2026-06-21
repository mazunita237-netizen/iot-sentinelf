const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, // e.g., 'device:create'
  description: { type: String },
  resource: { type: String, required: true }, // e.g., 'device'
  action: { type: String, required: true }, // e.g., 'create'
}, { timestamps: true });

module.exports = mongoose.model('Permission', permissionSchema);
