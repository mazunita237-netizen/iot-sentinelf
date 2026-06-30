const express = require('express');
const router = express.Router();
const Device = require('../models/Device');
const Transformer = require('../models/Transformer');
const { getMqttClient } = require('../modules/mqtt/mqttManager');
const { requireAuth, requirePermission } = require('../middleware/rbac');

// @route   GET /api/v1/devices
// @desc    Get all devices
router.get('/', requireAuth, requirePermission('device:read'), async (req, res) => {
  try {
    const devices = await Device.find().sort({ lastHeartbeat: -1 });
    res.json(devices);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/v1/devices/:id/command
// @desc    Send a command to a specific device via MQTT
router.post('/:id/command', requireAuth, requirePermission('device:control'), async (req, res) => {
  try {
    const deviceId = req.params.id;
    const { command, transformerId } = req.body;
    
    if (!command) {
      return res.status(400).json({ message: 'Command is required' });
    }

    const payload = { command };
    if (command === 'ASSIGN_TRANSFORMER') {
      if (!transformerId) return res.status(400).json({ message: 'transformerId required for assignment' });
      payload.transformerId = transformerId;
      
      // Update backend state directly so UI doesn't have to wait solely for telemetry
      await Device.findOneAndUpdate({ deviceId }, { 
        assignedTransformer: transformerId, 
        activationStatus: 'ACTIVE',
        assignmentStatus: 'ASSIGNED'
      });
      await Transformer.findOneAndUpdate({ transformer_id: transformerId }, { assignedDeviceId: deviceId });
    } else if (command === 'UNASSIGN') {
      const dev = await Device.findOne({ deviceId });
      if (dev && dev.assignedTransformer !== 'null') {
        await Transformer.findOneAndUpdate({ transformer_id: dev.assignedTransformer }, { assignedDeviceId: 'null' });
      }
      await Device.findOneAndUpdate({ deviceId }, { 
        assignedTransformer: 'null', 
        activationStatus: 'INACTIVE',
        assignmentStatus: 'UNASSIGNED'
      });
    } else if (command === 'ENABLE_SIMULATION' || command === 'FORCE_SIMULATION') {
      await Device.findOneAndUpdate({ deviceId }, { 
        activationStatus: 'SIMULATION'
      });
    } else if (command === 'DISABLE_SIMULATION') {
      await Device.findOneAndUpdate({ deviceId }, { 
        activationStatus: 'ACTIVE'
      });
    }

    const mqttClient = getMqttClient();
    if (mqttClient) {
      mqttClient.publish(`sentinel/devices/${deviceId}/commands`, JSON.stringify(payload));
      res.json({ message: `Command ${command} sent to ${deviceId}`, payload });
    } else {
      res.status(500).json({ message: 'MQTT Client not connected' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
