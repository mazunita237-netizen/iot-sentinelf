const Substation = require('./substation.model');
const Feeder = require('./feeder.model');
const Transformer = require('../transformers/transformer.model');

// @desc    Get complete Grid Overview
// @route   GET /api/v1/grid/overview
const getGridOverview = async (req, res) => {
  try {
    const totalSubstations = await Substation.countDocuments();
    const totalFeeders = await Feeder.countDocuments();
    const activeTransformers = await Transformer.countDocuments({ status: 'ONLINE', isDeleted: false });
    const criticalTransformers = await Transformer.countDocuments({ status: { $in: ['WARNING', 'FAULT'] }, isDeleted: false });

    // Aggregate total load across all online transformers
    const loadAggregation = await Transformer.aggregate([
      { $match: { status: 'ONLINE', isDeleted: false } },
      { $group: { _id: null, totalCapacity: { $sum: "$capacityKVA" } } }
    ]);

    const totalGridCapacityKVA = loadAggregation.length > 0 ? loadAggregation[0].totalCapacity : 0;

    res.json({
      topology: {
        regions: 1, // Currently fixed to REG-DEFAULT in Phase 3A
        substations: totalSubstations,
        feeders: totalFeeders,
        transformers: {
          active: activeTransformers,
          critical: criticalTransformers,
          total: activeTransformers + criticalTransformers
        }
      },
      metrics: {
        totalGridCapacityKVA,
        networkHealth: criticalTransformers > 0 ? Math.max(0, 100 - (criticalTransformers * 5)) : 100
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error processing grid overview', error: error.message });
  }
};

// @desc    Get all Substations (Regions)
// @route   GET /api/v1/grid/substations
const getSubstations = async (req, res) => {
  try {
    const substations = await Substation.find();
    res.json(substations);
  } catch (error) {
    res.status(500).json({ message: 'Server Error fetching substations' });
  }
};

module.exports = {
  getGridOverview,
  getSubstations
};
