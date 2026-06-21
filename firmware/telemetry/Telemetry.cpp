#include "Telemetry.h"
#include "../config/Config.h"
#include "../device/DeviceIdentity.h"
#include "../sensors/HardwareSensors.h"
#include "../simulation/Simulator.h"
#include "../mqtt/MqttManager.h"
#include <ArduinoJson.h>

Telemetry telemetry;

void Telemetry::begin() {
    _lastTelemetryTime = millis();
}

void Telemetry::process() {
    if (millis() - _lastTelemetryTime >= TELEMETRY_INTERVAL) {
        _lastTelemetryTime = millis();
        
        if (identity.isSimulationMode()) {
            simulator.generateData();
        } else {
            sensors.readAll();
        }
        
        String payload = buildPayload();
        
        // Publish to MQTT if fully active, in simulation, or in fault state
        if (identity.getState() == STATE_ACTIVE || identity.getState() == STATE_SIMULATION || identity.getState() == STATE_FAULT) {
            mqtt.publishTelemetry(payload);
        }
    }
}

String Telemetry::buildPayload() {
    float temp = identity.isSimulationMode() ? simulator.getTemperature() : sensors.getTemperature();
    float volt = identity.isSimulationMode() ? simulator.getVoltage() : sensors.getVoltage();
    float curr = identity.isSimulationMode() ? simulator.getCurrent() : sensors.getCurrent();
    float oil  = identity.isSimulationMode() ? simulator.getOilLevel() : sensors.getOilLevel();

    StaticJsonDocument<384> doc;
    doc["deviceId"] = identity.getDeviceId();
    doc["assignedTransformer"] = identity.getAssignedTransformer();
    doc["temperature"] = temp;
    doc["voltage"] = volt;
    doc["current"] = curr;
    doc["oilLevel"] = oil;
    
    // Dynamically list alarms if a fault condition is detected
    if (identity.getState() == STATE_FAULT) {
        JsonArray alarmsArr = doc.createNestedArray("alarms");
        if (temp > THRESHOLD_TEMP_MAX) alarmsArr.add("OVER_TEMPERATURE");
        if (volt < THRESHOLD_VOLTAGE_MIN) alarmsArr.add("UNDER_VOLTAGE");
        if (volt > THRESHOLD_VOLTAGE_MAX) alarmsArr.add("OVER_VOLTAGE");
        if (curr > THRESHOLD_CURRENT_MAX) alarmsArr.add("OVER_CURRENT");
        if (oil < THRESHOLD_OIL_MIN) alarmsArr.add("UNDER_OIL_LEVEL");
    }

    String json;
    serializeJson(doc, json);
    return json;
}
