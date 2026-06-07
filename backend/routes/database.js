const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const dbIntelligenceService = require('../services/dbIntelligence.service');
const dbScalingService = require('../services/dbScaling.service');
const AuditLog = require('../models/AuditLog');
const DBMetric = require('../models/DBMetric');

// @route   GET /api/v1/database/intelligence
// @desc    Get current utilization, predictions, and scaling recommendations
// @access  Private/Admin
router.get('/intelligence', protect, authorize('admin'), async (req, res) => {
  try {
    const intelligence = await dbIntelligenceService.generateRecommendations();
    res.json(intelligence);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/v1/database/scale
// @desc    Execute a scaling action via Safety Gate
// @access  Private/Admin
router.post('/scale', protect, authorize('admin'), async (req, res) => {
  try {
    const { action } = req.body;
    if (!action) return res.status(400).json({ message: 'Scaling action is required.' });

    // admin user id is req.user._id (from auth middleware)
    const auditLog = await dbScalingService.executeApprovedAction(action, req.user.id || req.user._id);
    
    res.json({ message: 'Scaling action executed', auditLog });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   GET /api/v1/database/audit
// @desc    Get execution audit logs
// @access  Private/Admin
router.get('/audit', protect, authorize('admin'), async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ timestamp: -1 }).limit(50);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/v1/database/metrics
// @desc    Get historical capacity metrics for charting
// @access  Private/Admin
router.get('/metrics', protect, authorize('admin'), async (req, res) => {
  try {
    // Get last 24 hours of metrics, grouped/sampled
    const metrics = await DBMetric.find().sort({ timestamp: -1 }).limit(1440);
    res.json(metrics);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
