const Geofence = require('./geofence.model');

// @desc    Get all active geofences
// @route   GET /api/v1/geofences
const getGeofences = async (req, res) => {
  try {
    const geofences = await Geofence.find({ active: true });
    res.json(geofences);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching geofences', error: error.message });
  }
};

// @desc    Create new geofence
// @route   POST /api/v1/geofences
const createGeofence = async (req, res) => {
  try {
    const { name, type, geometry, radius, color } = req.body;
    
    const geofence = await Geofence.create({
      name: name || `Zone ${new Date().getTime()}`,
      type,
      geometry,
      radius,
      color,
      createdBy: req.user ? req.user.id : null
    });

    res.status(201).json(geofence);
  } catch (error) {
    res.status(500).json({ message: 'Error creating geofence', error: error.message });
  }
};

module.exports = {
  getGeofences,
  createGeofence
};
