const mqtt = require('mqtt');
const { eventBus, SYSTEM_EVENTS } = require('../../shared/events/eventBus');

let mqttClient = null;
const recentMqttMessages = [];

const initMqtt = (io) => { // io is passed if we want to bind it later or we can bind io inside websocket module
  const brokerUrl = process.env.MQTT_BROKER_URL;
  const options = {
    username: process.env.MQTT_USERNAME,
    password: process.env.MQTT_PASSWORD,
    protocol: 'mqtts',
    reconnectPeriod: 5000,
    rejectUnauthorized: false
  };

  console.log('Connecting to MQTT Broker (Smart Grid Edition)...');
  mqttClient = mqtt.connect(brokerUrl, options);

  mqttClient.on('connect', () => {
    console.log('Connected to MQTT Broker.');
    
    // Subscribe to the new Grid Hierarchy topics
    // Format: grid/{region}/{substation}/{transformer}/telemetry
    // Also subscribe to legacy topics for older Wokwi simulations
    const topics = [
      'grid/+/+/+/telemetry',
      'grid/+/+/+/alerts',
      'grid/system/broadcast',
      'transformers/+/telemetry',
      'transformers/+/alerts',
      'sentinel/transformers/+',
      'sentinel/devices/+/telemetry',
      'sentinel/devices/+/alerts',
      'sentinel/devices/+/heartbeat',
      'sentinel/devices/+/status'
    ];

    mqttClient.subscribe(topics, (err) => {
      if (!err) {
        console.log(`Subscribed to Smart Grid topics: ${topics.join(', ')}`);
      } else {
        console.error('MQTT Subscription error:', err);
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
      console.log(`[RAW MQTT] Topic: ${topic} | Msg: ${message.toString()}`);
      const payload = JSON.parse(message.toString());
      
      // Keep a small buffer for debugging
      recentMqttMessages.push({ topic, payload, timestamp: new Date() });
      if (recentMqttMessages.length > 50) recentMqttMessages.shift();

      const parts = topic.split('/');
      
      if (parts[0] === 'grid' && parts.length === 5) {
        // grid/{region}/{substation}/{transformer}/{type}
        const region = parts[1];
        const substation = parts[2];
        const transformerCode = parts[3];
        const messageType = parts[4]; // 'telemetry' or 'alerts'

        const eventData = {
          region,
          substation,
          transformerCode,
          payload,
          timestamp: new Date()
        };

        if (messageType === 'telemetry') {
          console.log(`\n[1] MQTT RECEIVED: topic=${topic} | payload=`, payload);
          eventBus.emit(SYSTEM_EVENTS.MQTT_TELEMETRY_RECEIVED, eventData);
        } else if (messageType === 'alerts') {
          eventBus.emit(SYSTEM_EVENTS.MQTT_ALERT_RECEIVED, eventData);
        }
      } else if (parts[0] === 'transformers' && parts.length === 3) {
        // transformers/{transformerId}/{type}
        const transformerCode = parts[1];
        const messageType = parts[2];

        // Legacy payload has no region/substation, so default to null or extract from DB later
        const eventData = {
          region: 'Unknown',
          substation: 'Unknown',
          transformerCode,
          payload,
          timestamp: new Date()
        };

        if (messageType === 'telemetry') {
          console.log(`\n[1] MQTT RECEIVED (Legacy): topic=${topic} | payload=`, payload);
          eventBus.emit(SYSTEM_EVENTS.MQTT_TELEMETRY_RECEIVED, eventData);
        } else if (messageType === 'alerts') {
          eventBus.emit(SYSTEM_EVENTS.MQTT_ALERT_RECEIVED, eventData);
        }
      } else if (parts[0] === 'sentinel' && parts[1] === 'transformers' && parts.length === 3) {
        // sentinel/transformers/{transformerId}
        const transformerCode = parts[2];
        
        const eventData = {
          region: 'Unknown',
          substation: 'Unknown',
          transformerCode,
          payload,
          timestamp: new Date()
        };
        
        console.log(`\n[1] MQTT RECEIVED (Wokwi): topic=${topic} | payload=`, payload);
        
        // This topic seems to send both telemetry and alerts in the same payload, but mostly telemetry.
        eventBus.emit(SYSTEM_EVENTS.MQTT_TELEMETRY_RECEIVED, eventData);
        
        // If there are alerts, emit them too
        if (payload.alarms && payload.alarms.length > 0) {
           eventBus.emit(SYSTEM_EVENTS.MQTT_ALERT_RECEIVED, eventData);
        }
      } else if (parts[0] === 'sentinel' && parts[1] === 'devices' && parts.length === 4) {
        // sentinel/devices/{deviceId}/{type}
        const deviceId = parts[2];
        const messageType = parts[3];

        if (messageType === 'heartbeat') {
          const Device = require('../../models/Device');
          const Heartbeat = require('../../models/Heartbeat');
          const dev = await Device.findOneAndUpdate(
            { deviceId },
            {
              $set: {
                assignmentStatus: (payload.assignment === 'null' || !payload.assignment) ? 'UNASSIGNED' : 'ASSIGNED',
                wifi: payload.wifi,
                mqtt: payload.mqtt,
                batteryLevel: payload.battery || 100,
                signalStrength: payload.signal || -60,
                activationStatus: (payload.assignment === 'null' || !payload.assignment) ? 'INACTIVE' : (payload.mode === 'SIMULATION' ? 'SIMULATION' : 'ACTIVE'),
                assignedTransformer: payload.assignment || 'null',
                firmwareVersion: payload.firmware || '1.0.0',
                uptime: payload.uptime,
                lastSeen: new Date()
              }
            },
            { upsert: true, new: true }
          );
          
          await new Heartbeat({
            deviceId,
            online: payload.wifi && payload.mqtt,
            battery: payload.battery || 100,
            signal: payload.signal || -60
          }).save();

          io.emit('device_update', dev);
          return;
        }

        const transformerCode = payload.assignedTransformer || payload.transformer_id;

        if (!transformerCode) {
           console.warn(`[MQTT] Dropping message for ${deviceId} - No transformer assigned.`);
           return;
        }
        
        const eventData = {
          region: 'Unknown',
          substation: 'Unknown',
          transformerCode,
          payload,
          timestamp: new Date(),
          deviceId
        };
        
        if (messageType === 'telemetry') {
          console.log(`\n[1] MQTT RECEIVED (ESP32): topic=${topic} | payload=`, payload);
          eventBus.emit(SYSTEM_EVENTS.MQTT_TELEMETRY_RECEIVED, eventData);
        } else if (messageType === 'alerts') {
          eventBus.emit(SYSTEM_EVENTS.MQTT_ALERT_RECEIVED, eventData);
        }
      } else if (topic === 'grid/system/broadcast') {
        console.log('[MQTT] System Broadcast received:', payload);
      }
    } catch (err) {
      console.error('Error processing MQTT message:', err.message);
    }
  });
};

const getRecentMqttMessages = () => recentMqttMessages;
const getMqttClient = () => mqttClient;

module.exports = { initMqtt, getRecentMqttMessages, getMqttClient };
