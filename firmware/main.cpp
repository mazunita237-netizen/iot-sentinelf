#include <Arduino.h>
#include "device/DeviceIdentity.h"
#include "mqtt/MqttManager.h"
#include "telemetry/Telemetry.h"
#include "sensors/HardwareSensors.h"
#include "heartbeat/Heartbeat.h"
#include "alerts/Alarms.h"
#include "utils/Logger.h"

void setup() {
    // 1. Initialize Serial Logging
    logger.begin(115200);
    
    // 2. Initialize Hardware & Sensors
    sensors.begin();
    alarms.begin();
    
    // 3. Load Device Identity & State from NVS
    identity.begin();
    
    // 4. Connect WiFi and MQTT
    mqtt.begin();
    
    // 5. Start Timers
    telemetry.begin();
    heartbeat.begin();
    
    Serial.println("Initialization complete. Entering non-blocking loop.");
}

void loop() {
    // Run all non-blocking module loops
    mqtt.loop();
    telemetry.process();
    heartbeat.process();
    alarms.process();
    logger.process();
}
