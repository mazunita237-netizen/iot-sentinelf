#include "Heartbeat.h"
#include "../config/Config.h"
#include "../device/DeviceIdentity.h"
#include "../mqtt/MqttManager.h"
#include <WiFi.h>
#include <ArduinoJson.h>

Heartbeat heartbeat;

void Heartbeat::begin() {
    _lastHeartbeatTime = millis();
}

void Heartbeat::process() {
    if (millis() - _lastHeartbeatTime >= HEARTBEAT_INTERVAL) {
        _lastHeartbeatTime = millis();
        
        String payload = buildPayload();
        mqtt.publishHeartbeat(payload);
    }
}

String Heartbeat::buildPayload() {
    StaticJsonDocument<384> doc;
    doc["deviceId"] = identity.getDeviceId();
    doc["wifi"] = (WiFi.status() == WL_CONNECTED);
    doc["mqtt"] = mqtt.isConnected();
    doc["mode"] = identity.isSimulationMode() ? "SIMULATION" : "LIVE";
    doc["assignment"] = identity.getAssignedTransformer();
    doc["firmware"] = FIRMWARE_VERSION;
    doc["uptime"] = millis() / 1000;

    String json;
    serializeJson(doc, json);
    return json;
}
