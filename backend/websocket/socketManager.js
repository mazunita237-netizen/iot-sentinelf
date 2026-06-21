const { eventBus, SYSTEM_EVENTS } = require('../shared/events/eventBus');

const initSocketManager = (io) => {
  // Listen for Digital Twin updates and broadcast to WebSocket clients
  eventBus.on(SYSTEM_EVENTS.DIGITAL_TWIN_UPDATED, (data) => {
    // Log WEBSOCKET BROADCAST
    console.log(`\n[3] WEBSOCKET BROADCAST: Emitting 'telemetry:update' and 'digital_twin_update' for ${data.transformerCode}`);
    
    const frontendStatusMap = {
      'ACTIVE': 'online',
      'ONLINE': 'online',
      'WARNING': 'warning',
      'CRITICAL': 'critical',
      'FAULT': 'critical',
      'OFFLINE': 'offline'
    };

    // 1. Emit standard telemetry for AppContext and TransformerDetail components
    io.emit('telemetry', {
      transformer_id: data.transformerCode, // Legacy components expect transformer_id
      healthScore: data.healthScore,
      status: frontendStatusMap[data.status] || 'online', // Explicitly pass digital twin status
      alarms: data.status === 'CRITICAL' || data.status === 'WARNING' ? ['Status Alert'] : [],
      ...data.telemetry
    });

    // Also emit 'telemetry:update' as requested in acceptance criteria
    io.emit('telemetry:update', {
      transformer_id: data.transformerCode,
      ...data.telemetry
    });

    // 2. Emit digital twin update for GisMapDashboard
    io.emit('digital_twin_update', data);
  });

  // Listen for MQTT Alerts and broadcast
  eventBus.on(SYSTEM_EVENTS.MQTT_ALERT_RECEIVED, (data) => {
    console.log(`\n[3] WEBSOCKET BROADCAST: Emitting 'new_alerts' for ${data.transformerCode}`);
    io.emit('new_alerts', [data.payload]);
  });

  // DEBUG STREAMING (Temporary for End-to-End Validation)
  eventBus.on(SYSTEM_EVENTS.MQTT_TELEMETRY_RECEIVED, (data) => {
    io.emit('debug:mqtt_raw', { event: 'MQTT_TELEMETRY_RECEIVED', data });
  });

  eventBus.on(SYSTEM_EVENTS.DIGITAL_TWIN_UPDATED, (data) => {
    io.emit('debug:event_bus', { event: 'DIGITAL_TWIN_UPDATED', data });
  });
};

module.exports = { initSocketManager };
