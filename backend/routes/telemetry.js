const express = require('express');
const router = express.Router();
const TelemetryHistory = require('../modules/transformers/telemetry-history.model');
const Transformer = require('../models/Transformer');
const { protect } = require('../middleware/auth');

// @route   GET /api/telemetry/:id
// @desc    Get telemetry for a specific transformer
// @access  Private
router.get('/:id', protect, async (req, res) => {
  const { limit = 100 } = req.query;
  try {
    const transformer = await Transformer.findOne({ 
      $or: [{ transformer_id: req.params.id }, { transformerCode: req.params.id }] 
    });
    
    if (!transformer) {
      return res.json([]);
    }

    const telemetry = await TelemetryHistory.find({ transformerId: transformer._id })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));
      
    // The frontend expects the field to be `transformer_id` for backward compatibility
    const mappedTelemetry = telemetry.map(t => ({
      ...t.toObject(),
      transformer_id: req.params.id
    }));
      
    res.json(mappedTelemetry.reverse()); // Return chronological order for charts
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

const { getRecentMqttMessages } = require('../services/mqttService');

// @route   GET /api/telemetry/export/:id
// @desc    Export telemetry data to CSV
// @access  Private
router.get('/export/:id', protect, async (req, res) => {
  try {
    const transformer = await Transformer.findOne({ 
      $or: [{ transformer_id: req.params.id }, { transformerCode: req.params.id }] 
    });

    if (!transformer) {
      return res.status(404).json({ message: 'Transformer not found' });
    }

    const telemetry = await TelemetryHistory.find({ transformerId: transformer._id }).sort({ timestamp: -1 }).limit(1000);
    
    let csv = 'timestamp,transformer_id,temperature,voltage,current,oilLevel,healthScore\n';
    telemetry.forEach(t => {
      csv += `${t.timestamp.toISOString()},${req.params.id},${t.temperature},${t.voltage},${t.current},${t.oilLevel},${transformer.healthScore || 100}\n`;
    });

    res.header('Content-Type', 'text/csv');
    res.attachment(`telemetry-${req.params.id}.csv`);
    return res.send(csv);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/telemetry/mqtt/recent
// @desc    Get recent raw MQTT messages
// @access  Private
router.get('/mqtt/recent', protect, (req, res) => {
  try {
    res.json(getRecentMqttMessages());
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
