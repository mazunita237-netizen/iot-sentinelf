const express = require('express');
const router = express.Router();
const Telemetry = require('../models/Telemetry');
const { protect } = require('../middleware/auth');

// @route   GET /api/telemetry/:id
// @desc    Get telemetry for a specific transformer
// @access  Private
router.get('/:id', protect, async (req, res) => {
  const { limit = 100 } = req.query;
  try {
    const telemetry = await Telemetry.find({ transformer_id: req.params.id })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));
    res.json(telemetry.reverse()); // Return chronological order for charts
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/telemetry/export/:id
// @desc    Export telemetry data to CSV
// @access  Private
router.get('/export/:id', protect, async (req, res) => {
  try {
    const telemetry = await Telemetry.find({ transformer_id: req.params.id }).sort({ timestamp: -1 }).limit(1000);
    
    let csv = 'timestamp,transformer_id,temperature,voltage,current,oilLevel,healthScore\n';
    telemetry.forEach(t => {
      csv += `${t.timestamp.toISOString()},${t.transformer_id},${t.temperature},${t.voltage},${t.current},${t.oilLevel},${t.healthScore || 100}\n`;
    });

    res.header('Content-Type', 'text/csv');
    res.attachment(`telemetry-${req.params.id}.csv`);
    return res.send(csv);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
