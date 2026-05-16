const express = require('express');
const router = express.Router();
const Transformer = require('../models/Transformer');
const { protect } = require('../middleware/auth');

// @route   GET /api/transformers
// @desc    Get all transformers
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const transformers = await Transformer.find();
    res.json(transformers);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/transformers
// @desc    Add new transformer
// @access  Private
router.post('/', protect, async (req, res) => {
  const { transformer_id, location } = req.body;

  try {
    const existing = await Transformer.findOne({ transformer_id });
    if (existing) {
      return res.status(400).json({ message: 'Transformer already exists' });
    }

    const transformer = new Transformer({
      transformer_id,
      location,
      status: 'offline',
      healthScore: 100
    });

    const saved = await transformer.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/transformers/:id
// @desc    Delete transformer
// @access  Private
router.delete('/:id', protect, async (req, res) => {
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

module.exports = router;
