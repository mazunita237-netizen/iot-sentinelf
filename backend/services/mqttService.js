const mqtt = require('mqtt');
const Transformer = require('../models/Transformer');
const Telemetry = require('../models/Telemetry');
const { checkThresholds, calculateHealthScore } = require('./alertEngine');

let mqttClient = null;
const recentMqttMessages = [];

const initMqtt = (io) => {
  const brokerUrl = process.env.MQTT_BROKER_URL;
  const options = {
    username: process.env.MQTT_USERNAME,
    password: process.env.MQTT_PASSWORD,
    protocol: 'mqtts',
    reconnectPeriod: 5000, // automatic reconnect
    rejectUnauthorized: false // Required for some environments with HiveMQ
  };

  console.log('Connecting to MQTT Broker...');
  mqttClient = mqtt.connect(brokerUrl, options);

  mqttClient.on('connect', () => {
    console.log('Connected to HiveMQ Cloud');
    mqttClient.subscribe('sentinel/transformers/#', (err) => {
      if (!err) {
        console.log('Subscribed to sentinel/transformers/#');
      } else {
        console.error('Subscription error:', err);
      }
    });
  });

  mqttClient.on('error', (err) => {
    console.error('MQTT Connection Error:', err);
  });

  mqttClient.on('reconnect', () => {
    console.log('Reconnecting to MQTT...');
  });

  mqttClient.on('message', async (topic, message) => {
    try {
      const payload = JSON.parse(message.toString());
      
      // Basic payload validation
      if (!payload.transformer_id || payload.temperature === undefined) {
        console.warn('Invalid payload format received:', payload);
        return;
      }

      // Log in-memory circular buffer
      recentMqttMessages.push({
        topic,
        payload,
        timestamp: new Date()
      });
      if (recentMqttMessages.length > 20) {
        recentMqttMessages.shift();
      }

      // 1. Calculate Health Score
      const healthScore = calculateHealthScore(payload);
      payload.healthScore = healthScore;

      // 2. Alert Engine
      const newAlerts = await checkThresholds(payload);
      payload.alarms = newAlerts.map(a => a.type);
      
      const highestSeverity = newAlerts.reduce((acc, curr) => {
        if (curr.severity === 'critical') return 'critical';
        if (curr.severity === 'danger' && acc !== 'critical') return 'warning'; // map danger to warning status
        if (curr.severity === 'warning' && acc === 'online') return 'warning';
        return acc;
      }, 'online');

      // 3. Update Transformer Status
      await Transformer.findOneAndUpdate(
        { transformer_id: payload.transformer_id },
        { 
          $set: { 
            status: highestSeverity === 'critical' ? 'critical' : (highestSeverity === 'warning' ? 'warning' : 'online'),
            lastActive: new Date(),
            healthScore: healthScore
          } 
        },
        { upsert: true, new: true }
      );

      // 4. Save Telemetry
      const telemetryDoc = new Telemetry({
        ...payload,
        timestamp: new Date()
      });
      await telemetryDoc.save();
      
      console.log(`[MQTT] Processed telemetry for ${payload.transformer_id} | Health: ${healthScore}% | Alerts: ${newAlerts.length}`);

      // 5. Broadcast to Frontend via Socket.IO
      io.emit('telemetry', payload);
      if (newAlerts.length > 0) {
        newAlerts.forEach(a => console.log(`[ALERT] ${a.severity.toUpperCase()}: ${a.message}`));
        io.emit('new_alerts', newAlerts);
      }

    } catch (err) {
      console.error('Error processing MQTT message:', err.message);
    }
  });
};

const getRecentMqttMessages = () => recentMqttMessages;

module.exports = { initMqtt, getRecentMqttMessages };
