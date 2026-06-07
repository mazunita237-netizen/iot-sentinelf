const Transformer = require('./transformer.model');
const TelemetryCurrent = require('./telemetry-current.model');
const TelemetryHistory = require('./telemetry-history.model');

// @desc    Get all transformers in the grid
// @route   GET /api/v1/transformers
const getGridTransformers = async (req, res) => {
  try {
    const transformers = await Transformer.find({ isDeleted: false })
      .populate('substationId', 'name code')
      .populate('feederId', 'name code');
      
    res.json(transformers);
  } catch (error) {
    res.status(500).json({ message: 'Server Error fetching grid transformers', error: error.message });
  }
};

// @desc    Get specific transformer details and current telemetry
// @route   GET /api/v1/transformers/:id
const getTransformerById = async (req, res) => {
  try {
    const transformer = await Transformer.findOne({ _id: req.params.id, isDeleted: false })
      .populate('substationId', 'name code')
      .populate('feederId', 'name code');

    if (!transformer) {
      return res.status(404).json({ message: 'Transformer not found' });
    }

    const currentTelemetry = await TelemetryCurrent.findOne({ transformerId: transformer._id });

    res.json({
      transformer,
      currentTelemetry: currentTelemetry || null
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error fetching transformer details', error: error.message });
  }
};

module.exports = {
  getGridTransformers,
  getTransformerById
};
