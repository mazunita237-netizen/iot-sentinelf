#include "CommandHandler.h"
#include "../device/DeviceIdentity.h"
#include <ArduinoJson.h>

CommandHandler commandHandler;

void CommandHandler::processIncomingMessage(String topic, String payload) {
    StaticJsonDocument<384> doc;
    DeserializationError error = deserializeJson(doc, payload);
    
    if (error) {
        Serial.print("Failed to parse command JSON: ");
        Serial.println(error.c_str());
        return;
    }
    
    const char* command = doc["command"];
    if (!command) return;
    
    String cmdStr = String(command);
    Serial.print("Received command: ");
    Serial.println(cmdStr);
    
    if (cmdStr == "ASSIGN_TRANSFORMER") {
        const char* tId = doc["transformerId"];
        if (tId) {
            identity.setAssignedTransformer(String(tId));
            identity.setState(STATE_ACTIVE);
            Serial.print("> Assigned to transformer: ");
            Serial.println(tId);
        } else {
            Serial.println("> Error: ASSIGN_TRANSFORMER command missing transformerId");
        }
    }
    else if (cmdStr == "UNASSIGN") {
        identity.clearAssignment();
        Serial.println("> Device unassigned");
    }
    else if (cmdStr == "ENABLE_SIMULATION") {
        identity.setSimulationMode(true);
        if (identity.getState() == STATE_ACTIVE) {
            identity.setState(STATE_SIMULATION);
        }
        Serial.println("> Simulation mode enabled");
    }
    else if (cmdStr == "DISABLE_SIMULATION") {
        identity.setSimulationMode(false);
        if (identity.getState() == STATE_SIMULATION) {
            identity.setState(STATE_ACTIVE);
        }
        Serial.println("> Simulation mode disabled");
    }
    else if (cmdStr == "FORCE_SIMULATION") {
        identity.setSimulationMode(true);
        identity.setState(STATE_SIMULATION);
        Serial.println("> Forced Simulation mode");
    }
}
