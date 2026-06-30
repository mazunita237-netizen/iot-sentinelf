const express = require('express');
const router = express.Router();
const Transformer = require('../models/Transformer');
const Device = require('../models/Device');
const DeviceAssignment = require('../models/DeviceAssignment');
const { getMqttClient } = require('../modules/mqtt/mqttManager');
const { requireAuth, requirePermission } = require('../middleware/rbac');

// @route   GET /api/v1/assets/transformers
// @desc    Get all transformers with asset details
router.get('/transformers', requireAuth, requirePermission('transformer:read'), async (req, res) => {
  try {
    const transformers = await Transformer.find().sort({ createdAt: -1 });
    res.json(transformers);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/v1/assets/transformers
// @desc    Create a new transformer asset (Default PENDING_IOT)
router.post('/transformers', requireAuth, requirePermission('transformer:create'), async (req, res) => {
  try {
    const { transformer_id, name, capacityKVA, latitude, longitude, region } = req.body;
    
    // Auto-generate transformer_id if not provided
    const newId = transformer_id || `TR-${Math.floor(1000 + Math.random() * 9000)}`;

    const newAsset = new Transformer({
      transformer_id: newId,
      transformerCode: newId,
      name,
      capacityKVA,
      latitude,
      longitude,
      region,
      status: 'PENDING_IOT'
    });

    await newAsset.save();
    res.status(201).json(newAsset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create asset' });
  }
});

// @route   GET /api/v1/assets/devices
// @desc    Get full IoT device registry
router.get('/devices', requireAuth, requirePermission('device:read'), async (req, res) => {
  try {
    const devices = await Device.find().sort({ lastSeen: -1 });
    res.json(devices);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/v1/assets/assignments
// @desc    Get all provisioning assignments log
router.get('/assignments', requireAuth, requirePermission('device:read'), async (req, res) => {
  try {
    const assignments = await DeviceAssignment.find().sort({ assignedAt: -1 });
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/v1/assets/provision
// @desc    Bind an IoT Device to a Transformer
router.post('/provision', requireAuth, requirePermission('device:create'), async (req, res) => {
  try {
    const { deviceId, transformerId, qrCode, gpsLat, gpsLng } = req.body;

    const device = await Device.findOne({ deviceId });
    if (!device) return res.status(404).json({ message: 'Device not found in registry' });
    if (device.assignmentStatus === 'ASSIGNED') return res.status(400).json({ message: 'Device is already assigned to another asset' });

    const transformer = await Transformer.findOne({ transformer_id: transformerId });
    if (!transformer) return res.status(404).json({ message: 'Transformer not found' });
    if (transformer.assignedDeviceId && transformer.assignedDeviceId !== 'null') return res.status(400).json({ message: 'Transformer already has a device' });

    // Validate QR code if supplied (simulated validation)
    if (qrCode && device.qrCode && qrCode !== device.qrCode) {
      return res.status(400).json({ message: 'Invalid QR Code for this device' });
    }

    // 1. Create Assignment Audit Log
    const assignment = new DeviceAssignment({
      transformerId,
      deviceId,
      assignedBy: req.user ? req.user.email : 'SystemAdmin'
    });
    await assignment.save();

    // 2. Update Device State
    device.assignmentStatus = 'ASSIGNED';
    device.activationStatus = 'ACTIVE';
    device.assignedTransformer = transformerId;
    if (gpsLat && gpsLng) {
      device.gpsLat = gpsLat;
      device.gpsLng = gpsLng;
    }
    await device.save();

    // 3. Update Transformer State
    transformer.status = 'ACTIVE';
    transformer.assignedDeviceId = deviceId;
    await transformer.save();

    // 4. Dispatch MQTT Command to physical device
    const mqttClient = getMqttClient();
    if (mqttClient) {
      mqttClient.publish(`sentinel/devices/${deviceId}/commands`, JSON.stringify({
        command: 'ASSIGN_TRANSFORMER',
        transformerId: transformerId
      }));
    }

    res.json({ message: 'Provisioning successful', device, transformer, assignment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Provisioning error' });
  }
});

module.exports = router;
