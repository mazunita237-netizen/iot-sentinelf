const EventEmitter = require('events');

class InternalEventBus extends EventEmitter {}

const eventBus = new InternalEventBus();

// Core System Events Dictionary
const SYSTEM_EVENTS = {
  MQTT_TELEMETRY_RECEIVED: 'mqtt:telemetry_received',
  MQTT_ALERT_RECEIVED: 'mqtt:alert_received',
  TRANSFORMER_STATE_CHANGED: 'transformer:state_changed',
  DIGITAL_TWIN_UPDATED: 'digital_twin:updated',
  GIS_MARKER_UPDATE: 'gis:marker_update'
};

module.exports = {
  eventBus,
  SYSTEM_EVENTS
};
