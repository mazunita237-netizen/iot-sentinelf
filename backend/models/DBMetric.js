const mongoose = require('mongoose');

const dbMetricSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  storageSizeMB: { type: Number, required: true },
  dataSizeMB: { type: Number, required: true },
  indexSizeMB: { type: Number, required: true },
  collections: { type: Number },
  objects: { type: Number },
  
  // Throughput and latency 
  opsPerSecond: { type: Number },
  avgLatencyMs: { type: Number },
  
  // Utilization
  utilizationPercent: { type: Number, required: true },
  
  // Forecast fields attached by the intelligence layer periodically
  predictedDaysToFull: { type: Number },
  growthRateMBPerDay: { type: Number }
});

module.exports = mongoose.model('DBMetric', dbMetricSchema);
