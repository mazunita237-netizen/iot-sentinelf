const Transformer = require('../transformers/transformer.model');
const TelemetryHistory = require('../transformers/telemetry-history.model');

// @desc    Get regional load distribution
// @route   GET /api/v1/analytics/regional-load
const getRegionalLoad = async (req, res) => {
  try {
    const regionalLoad = await Transformer.aggregate([
      { $match: { status: 'ONLINE', isDeleted: false } },
      { 
        $group: { 
          _id: "$regionId", 
          totalLoadKW: { $sum: "$capacityKVA" }, // Simulated load approximation
          transformerCount: { $sum: 1 }
        } 
      },
      { $sort: { totalLoadKW: -1 } }
    ]);
    
    // In a real app we would join with Regions collection, but using Region ID for now
    res.json(regionalLoad.map(r => ({
      region: r._id,
      loadKW: r.totalLoadKW,
      activeTransformers: r.transformerCount
    })));
  } catch (error) {
    res.status(500).json({ message: 'Error aggregating regional load', error: error.message });
  }
};

// @desc    Get fault frequency by zone/substation
// @route   GET /api/v1/analytics/fault-frequency
const getFaultFrequency = async (req, res) => {
  try {
    const faultDistribution = await Transformer.aggregate([
      { $match: { faultProbability: { $gt: 0 }, isDeleted: false } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          avgFaultProbability: { $avg: "$faultProbability" }
        }
      }
    ]);
    
    res.json(faultDistribution);
  } catch (error) {
    res.status(500).json({ message: 'Error aggregating fault frequencies', error: error.message });
  }
};

// @desc    Get aggregated historical telemetry for charts
// @route   GET /api/v1/analytics/history
const getTelemetryHistory = async (req, res) => {
  try {
    const hours = parseInt(req.query.hours) || 24;
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);

    // Dynamic grouping based on timeframe to prevent massive payloads
    let groupInterval;
    if (hours <= 1) groupInterval = { $dateToString: { format: "%Y-%m-%dT%H:%M:00.000Z", date: "$timestamp" } }; // Per minute
    else if (hours <= 24) groupInterval = { $dateToString: { format: "%Y-%m-%dT%H:00:00.000Z", date: "$timestamp" } }; // Per hour
    else groupInterval = { $dateToString: { format: "%Y-%m-%dT00:00:00.000Z", date: "$timestamp" } }; // Per day

    const history = await TelemetryHistory.aggregate([
      { $match: { timestamp: { $gte: cutoff } } },
      { 
        $group: {
          _id: groupInterval,
          avgTemp: { $avg: "$temperature" },
          avgVoltage: { $avg: "$voltage" },
          avgCurrent: { $avg: "$current" },
          avgOil: { $avg: "$oilLevel" },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(history.map(h => ({
      time: h._id,
      temperature: h.avgTemp,
      voltage: h.avgVoltage,
      current: h.avgCurrent,
      oilLevel: h.avgOil,
      samples: h.count
    })));
  } catch (error) {
    res.status(500).json({ message: 'Error fetching telemetry history', error: error.message });
  }
};

module.exports = {
  getRegionalLoad,
  getFaultFrequency,
  getTelemetryHistory
};
