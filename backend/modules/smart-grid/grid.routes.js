const express = require('express');
const router = express.Router();
const { getGridOverview, getSubstations } = require('./grid.controller');
const { protect } = require('../../middleware/auth');

router.get('/overview', protect, getGridOverview);
router.get('/substations', protect, getSubstations);

module.exports = router;
