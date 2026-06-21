#include "Alarms.h"
#include "../config/Config.h"
#include "../device/DeviceIdentity.h"
#include "../sensors/HardwareSensors.h"
#include "../simulation/Simulator.h"

Alarms alarms;

void Alarms::begin() {
    pinMode(PIN_LED_GREEN, OUTPUT);
    pinMode(PIN_LED_BLUE, OUTPUT);
    pinMode(PIN_LED_YELLOW, OUTPUT);
    pinMode(PIN_LED_RED, OUTPUT);
    pinMode(PIN_BUZZER, OUTPUT);
}

void Alarms::process() {
    evaluateThresholds();
    updateLEDs();
    updateBuzzer();
}

void Alarms::evaluateThresholds() {
    float temp = identity.isSimulationMode() ? simulator.getTemperature() : sensors.getTemperature();
    float volt = identity.isSimulationMode() ? simulator.getVoltage() : sensors.getVoltage();
    float curr = identity.isSimulationMode() ? simulator.getCurrent() : sensors.getCurrent();
    float oil  = identity.isSimulationMode() ? simulator.getOilLevel() : sensors.getOilLevel();

    _faultActive = false;
    if (temp > THRESHOLD_TEMP_MAX) _faultActive = true;
    if (volt < THRESHOLD_VOLTAGE_MIN || volt > THRESHOLD_VOLTAGE_MAX) _faultActive = true;
    if (curr > THRESHOLD_CURRENT_MAX) _faultActive = true;
    if (oil < THRESHOLD_OIL_MIN) _faultActive = true;

    if (_faultActive && identity.getState() == STATE_ACTIVE) {
        identity.setState(STATE_FAULT);
    } else if (!_faultActive && identity.getState() == STATE_FAULT) {
        identity.setState(STATE_ACTIVE);
    }
}

void Alarms::updateLEDs() {
    digitalWrite(PIN_LED_GREEN, LOW);
    digitalWrite(PIN_LED_BLUE, LOW);
    digitalWrite(PIN_LED_YELLOW, LOW);
    digitalWrite(PIN_LED_RED, LOW);

    switch(identity.getState()) {
        case STATE_WAITING_ASSIGNMENT:
            digitalWrite(PIN_LED_BLUE, HIGH);
            break;
        case STATE_ACTIVE:
            digitalWrite(PIN_LED_GREEN, HIGH);
            break;
        case STATE_SIMULATION:
            digitalWrite(PIN_LED_YELLOW, HIGH);
            break;
        case STATE_FAULT:
            digitalWrite(PIN_LED_RED, HIGH);
            break;
        default:
            break;
    }
}

void Alarms::updateBuzzer() {
    if (identity.getState() == STATE_FAULT) {
        if (millis() - _lastBuzzerToggle > 500) {
            _lastBuzzerToggle = millis();
            _buzzerState = !_buzzerState;
            digitalWrite(PIN_BUZZER, _buzzerState ? HIGH : LOW);
        }
    } else {
        digitalWrite(PIN_BUZZER, LOW);
    }
}
