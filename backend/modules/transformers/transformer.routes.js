const express = require('express');
const router = express.Router();
const { getGridTransformers, getTransformerById } = require('./transformer.controller');
const { protect } = require('../../middleware/auth');

router.get('/', protect, getGridTransformers);
router.get('/:id', protect, getTransformerById);

module.exports = router;
