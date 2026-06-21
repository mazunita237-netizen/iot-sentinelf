#include "Logger.h"
#include "../device/DeviceIdentity.h"
#include "../sensors/HardwareSensors.h"
#include "../simulation/Simulator.h"
#include "../mqtt/MqttManager.h"

Logger logger;

void Logger::begin(long baudRate) {
    Serial.begin(baudRate);
    Serial.println("\n\n--- IoT Sentinel Firmware Booting ---");
}

void Logger::process() {
    // 1. Process periodic status print
    if (millis() - _lastLogTime >= 10000) {
        _lastLogTime = millis();
        
        Serial.println("==================================");
        Serial.print("Device ID: "); Serial.println(identity.getDeviceId());
        Serial.print("State: "); Serial.println(identity.getState());
        Serial.print("Transformer: "); Serial.println(identity.getAssignedTransformer());
        Serial.print("Mode: "); Serial.println(identity.isSimulationMode() ? "SIMULATION" : "LIVE");
        Serial.print("MQTT Connected: "); Serial.println(mqtt.isConnected() ? "YES" : "NO");
        Serial.println("==================================");
    }

    // 2. Process Local Serial Console Commands
    if (Serial.available() > 0) {
        String cmd = Serial.readStringUntil('\n');
        cmd.trim();
        if (cmd == "assign") {
            identity.setAssignedTransformer("TR_LOCAL");
            identity.setState(STATE_ACTIVE);
            Serial.println("> Forced Local Assignment");
        } else if (cmd == "simulate") {
            identity.setSimulationMode(true);
            identity.setState(STATE_SIMULATION);
            Serial.println("> Forced Simulation Mode");
        } else if (cmd == "status") {
            _lastLogTime = 0; // Trigger immediate print on next loop
            Serial.println("> Status Requested");
        } else if (cmd == "reboot") {
            Serial.println("> Rebooting...");
            ESP.restart();
        }
    }
}
