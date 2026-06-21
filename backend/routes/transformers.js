const express = require('express');
const router = express.Router();
const Transformer = require('../models/Transformer');
const { requireAuth, requirePermission } = require('../middleware/rbac');

// @route   GET /api/transformers
// @desc    Get all transformers
// @access  Private
router.get('/', requireAuth, requirePermission('transformer:read'), async (req, res) => {
  try {
    const { region, status, search } = req.query;
    const query = {};

    if (region && region !== 'All') {
      query.region = region;
    }
    
    if (status && status !== 'All') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { transformer_id: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }

    const transformers = await Transformer.find(query);
    res.json(transformers);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/transformers
// @desc    Add new transformer
// @access  Private
router.post('/', requireAuth, requirePermission('transformer:create'), async (req, res) => {
  const { 
    transformer_id, 
    name, 
    location,
    latitude,
    longitude,
    capacity,
    voltageRating,
    currentThreshold,
    temperatureThreshold,
    oilMonitoringEnabled,
    firmwareVersion,
    mqttTopic 
  } = req.body;

  try {
    const existingId = await Transformer.findOne({ transformer_id });
    if (existingId) {
      return res.status(400).json({ message: 'Transformer ID already exists' });
    }

    const existingName = await Transformer.findOne({ name });
    if (existingName) {
      return res.status(400).json({ message: 'Transformer name already exists' });
    }

    const transformerData = {
      transformer_id: transformer_id || `TRF-${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
      name,
      location,
      status: 'PENDING_IOT',
      healthScore: 100,
      capacity,
      voltageRating,
      currentThreshold,
      temperatureThreshold,
      oilMonitoringEnabled,
      firmwareVersion,
      mqttTopic,
      latitude: latitude ? parseFloat(latitude) : undefined,
      longitude: longitude ? parseFloat(longitude) : undefined
    };

    const transformer = new Transformer(transformerData);

    const saved = await transformer.save();
    res.status(201).json(saved);
  } catch (error) {
    console.error("Error saving transformer:", error);
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

// @route   DELETE /api/transformers/:id
// @desc    Delete transformer
// @access  Private
router.delete('/:id', requireAuth, requirePermission('transformer:delete'), async (req, res) => {
  try {
    const transformer = await Transformer.findById(req.params.id);
    if (!transformer) {
      return res.status(404).json({ message: 'Transformer not found' });
    }
    await transformer.deleteOne();
    res.json({ message: 'Transformer removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/transformers/ai/diagnostics
// @desc    Perform simulated AI-driven diagnostics scan on a transformer
// @access  Private
router.post('/ai/diagnostics', requireAuth, requirePermission('report:read'), async (req, res) => {
  const { transformer_id } = req.body;
  if (!transformer_id) {
    return res.status(400).json({ message: 'Transformer ID is required' });
  }

  try {
    const transformer = await Transformer.findOne({ transformer_id });
    const health = transformer ? transformer.healthScore : 90;
    
    // Simulate diagnostic metrics based on the current health of the transformer
    const diagnosticScore = Math.max(20, Math.min(100, health - 5 + Math.floor(Math.random() * 10)));
    
    const h2 = Math.floor((100 - diagnosticScore) * 3 + Math.random() * 20 + 10);
    const ch4 = Math.floor((100 - diagnosticScore) * 2 + Math.random() * 15 + 5);
    const c2h2 = parseFloat(((100 - diagnosticScore) * 0.1 + Math.random() * 0.5).toFixed(2));
    const c2h4 = Math.floor((100 - diagnosticScore) * 1.8 + Math.random() * 10 + 5);
    const co = Math.floor((100 - diagnosticScore) * 5 + Math.random() * 100 + 100);

    const windingStress = diagnosticScore < 60 ? 'Critical' : diagnosticScore < 80 ? 'Elevated' : 'Normal';
    const coolingEfficiency = Math.floor(diagnosticScore * 0.9 + Math.random() * 8);
    const insulationAgeing = Math.max(1, Math.floor(diagnosticScore * 0.25 + Math.random() * 5));

    let recommendation = 'No immediate action required. Continue routine telemetry polling.';
    if (diagnosticScore < 60) {
      recommendation = 'CRITICAL: Dissolved Gas Analysis limits exceeded. Schedule immediate outage and oil purification.';
    } else if (diagnosticScore < 80) {
      recommendation = 'WARNING: Elevated thermal stress. Schedule insulation resistance and sweep frequency response analysis (SFRA) testing within 30 days.';
    }

    return res.json({
      transformer_id,
      timestamp: new Date(),
      diagnosticScore,
      dga: {
        hydrogen: h2,
        methane: ch4,
        acetylene: c2h2,
        ethylene: c2h4,
        carbonMonoxide: co
      },
      windingStress,
      coolingEfficiency: Math.min(100, coolingEfficiency),
      insulationAgeing,
      recommendation
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
