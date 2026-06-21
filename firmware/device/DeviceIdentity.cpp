#include "DeviceIdentity.h"
#include <Preferences.h>

DeviceIdentity identity;
Preferences preferences;

void DeviceIdentity::begin() {
    // Generate MAC-based Device ID
    uint64_t mac = ESP.getEfuseMac();
    char buf[16];
    snprintf(buf, sizeof(buf), "DEV%04X", (uint16_t)(mac >> 32));
    _deviceId = String(buf);
    
    _state = STATE_BOOTING;
    _simulationMode = false;

    loadFromNVS();
    
    if (_assignedTransformer.length() > 0 && _assignedTransformer != "null") {
        _state = STATE_ACTIVE;
    } else {
        _state = STATE_WAITING_ASSIGNMENT;
    }
}

void DeviceIdentity::loadFromNVS() {
    preferences.begin("sentinel", true);
    _assignedTransformer = preferences.getString("transformer", "null");
    _simulationMode = preferences.getBool("simMode", false);
    preferences.end();
}

void DeviceIdentity::saveToNVS() {
    preferences.begin("sentinel", false);
    preferences.putString("transformer", _assignedTransformer);
    preferences.putBool("simMode", _simulationMode);
    preferences.end();
}

String DeviceIdentity::getDeviceId() const { return _deviceId; }
String DeviceIdentity::getAssignedTransformer() const { return _assignedTransformer; }
DeviceState DeviceIdentity::getState() const { return _state; }
bool DeviceIdentity::isSimulationMode() const { return _simulationMode; }

void DeviceIdentity::setAssignedTransformer(String transformerId) {
    _assignedTransformer = transformerId;
    saveToNVS();
}

void DeviceIdentity::setState(DeviceState state) { _state = state; }

void DeviceIdentity::setSimulationMode(bool mode) {
    _simulationMode = mode;
    saveToNVS();
}

void DeviceIdentity::clearAssignment() {
    _assignedTransformer = "null";
    saveToNVS();
    _state = STATE_WAITING_ASSIGNMENT;
}
