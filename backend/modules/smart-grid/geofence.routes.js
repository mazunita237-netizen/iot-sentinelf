const express = require('express');
const router = express.Router();
const { getGeofences, createGeofence } = require('./geofence.controller');
const { protect } = require('../../middleware/auth');

router.route('/')
  .get(protect, getGeofences)
  .post(protect, createGeofence);

module.exports = router;
