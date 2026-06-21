const mqtt = require('mqtt');
const Transformer = require('../models/Transformer');
const Telemetry = require('../models/Telemetry');
const Device = require('../models/Device');
const { checkThresholds, calculateHealthScore } = require('./alertEngine');

let mqttClient = null;
const recentMqttMessages = [];
const lastEmitMap = {};

const initMqtt = (io) => {
  const brokerUrl = process.env.MQTT_BROKER_URL;
  const options = {
    username: process.env.MQTT_USERNAME,
    password: process.env.MQTT_PASSWORD,
    protocol: 'mqtts',
    reconnectPeriod: 5000,
    rejectUnauthorized: false
  };

  console.log('Connecting to MQTT Broker...');
  mqttClient = mqtt.connect(brokerUrl, options);

  mqttClient.on('connect', () => {
    console.log('Connected to HiveMQ Cloud');
    mqttClient.subscribe('sentinel/devices/#', (err) => {
      if (!err) console.log('Subscribed to sentinel/devices/#');
    });
  });

  mqttClient.on('error', (err) => console.error('MQTT Connection Error:', err));
  mqttClient.on('reconnect', () => console.log('Reconnecting to MQTT...'));

  mqttClient.on('message', async (topic, message) => {
    try {
      const payload = JSON.parse(message.toString());
      const parts = topic.split('/');
      if (parts.length < 4) return; // Expecting sentinel/devices/{deviceId}/{action}
      
      const deviceId = parts[2];
      const action = parts[3]; // telemetry, heartbeat, status, alerts

      if (action === 'heartbeat') {
        const dev = await Device.findOneAndUpdate(
          { deviceId },
          {
            $set: {
              assignmentStatus: payload.assignmentState === 'STATE_WAITING_ASSIGNMENT' ? 'UNASSIGNED' : 'ASSIGNED',
              wifi: payload.wifi,
              mqtt: payload.mqtt,
              batteryLevel: payload.battery || 100,
              signalStrength: payload.signal || -60,
              mode: payload.mode || 'LIVE',
              assignedTransformer: payload.assignment || 'null',
              firmwareVersion: payload.firmware || '1.0.0',
              uptime: payload.uptime,
              lastSeen: new Date()
            }
          },
          { upsert: true, new: true }
        );
        
        // Save distinct Heartbeat record
        const Heartbeat = require('../models/Heartbeat');
        await new Heartbeat({
          deviceId,
          online: payload.wifi && payload.mqtt,
          battery: payload.battery || 100,
          signal: payload.signal || -60
        }).save();

        io.emit('device_update', dev);
        return;
      }

      if (action === 'telemetry') {
        // Find if this device is assigned to a transformer
        const dev = await Device.findOne({ deviceId });
        if (!dev) {
          console.warn(`[MQTT] Orphaned telemetry ignored for unknown device: ${deviceId}`);
          return; // Do not create devices from telemetry
        }
        if (dev.assignedTransformer === 'null') return; // Do not map unassigned telemetry
        
        const transformerId = dev.assignedTransformer;
        payload.transformer_id = transformerId; // Map to legacy format for UI compatibility

        const healthScore = calculateHealthScore(payload);
        payload.healthScore = healthScore;

        const newAlerts = await checkThresholds(payload);
        payload.alarms = newAlerts.map(a => a.type);

        const highestSeverity = newAlerts.reduce((acc, curr) => {
          if (curr.severity === 'critical') return 'critical';
          if (curr.severity === 'danger' && acc !== 'critical') return 'warning';
          if (curr.severity === 'warning' && acc === 'online') return 'warning';
          return acc;
        }, 'online');

        await Transformer.findOneAndUpdate(
          { transformer_id: transformerId },
          { 
            $set: { 
              status: dev.mode === 'SIMULATION' ? 'simulation' : (highestSeverity === 'critical' ? 'critical' : (highestSeverity === 'warning' ? 'warning' : 'online')),
              lastActive: new Date(),
              healthScore: healthScore,
              deviceId: deviceId
            } 
          },
          { upsert: true, new: true }
        );

        const telemetryDoc = new Telemetry({ ...payload, timestamp: new Date() });
        await telemetryDoc.save();

        // Throttling WebSocket emissions to max 1 update per second per device
        const now = Date.now();
        if (!lastEmitMap[deviceId] || (now - lastEmitMap[deviceId] >= 1000)) {
          lastEmitMap[deviceId] = now;
          io.emit('telemetry', payload);
        }

        if (newAlerts.length > 0) {
          io.emit('new_alerts', newAlerts);
        }
      }

      if (action === 'status') {
         // Custom retained status handling if needed
      }

    } catch (err) {
      // JSON parse or logic error
      // console.error('Error processing MQTT message:', err.message);
    }
  });
};

const getRecentMqttMessages = () => recentMqttMessages;
const getMqttClient = () => mqttClient;

module.exports = { initMqtt, getRecentMqttMessages, getMqttClient };
