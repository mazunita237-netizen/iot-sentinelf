const express = require('express');
const router = express.Router();
const { getRegionalLoad, getFaultFrequency, getTelemetryHistory } = require('./analytics.controller');
const { protect } = require('../../middleware/auth');

router.get('/regional-load', protect, getRegionalLoad);
router.get('/fault-frequency', protect, getFaultFrequency);
router.get('/history', protect, getTelemetryHistory);

module.exports = router;
