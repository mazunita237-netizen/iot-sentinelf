const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportId: {
    type: String,
    required: true,
    unique: true
  },
  generatedAt: {
    type: Date,
    default: Date.now
  },
  period: {
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true }
  },
  transformerId: {
    type: String, // 'all' for grid report, or specific ID
    default: 'all'
  },
  exportFormat: {
    type: String,
    enum: ['pdf', 'excel', 'csv'],
    required: true
  },
  fileLocation: {
    type: String, // Path to the generated file or URL
    required: true
  },
  generationStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'completed'
  },
  metadata: {
    totalRecords: Number,
    totalAlerts: Number,
    avgHealthScore: Number
  }
});

module.exports = mongoose.model('Report', reportSchema);
