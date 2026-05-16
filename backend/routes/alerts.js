const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');
const { protect } = require('../middleware/auth');

// @route   GET /api/alerts
// @desc    Get recent alerts
// @access  Private
router.get('/', protect, async (req, res) => {
  const { limit = 50 } = req.query;
  try {
    const alerts = await Alert.find()
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/alerts/:id/resolve
// @desc    Mark alert as resolved
// @access  Private
router.put('/:id/resolve', protect, async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }
    alert.resolved = true;
    await alert.save();
    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
