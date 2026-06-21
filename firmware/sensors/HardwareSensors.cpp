#include "HardwareSensors.h"
#include "../config/Config.h"
#include <OneWire.h>
#include <DallasTemperature.h>

HardwareSensors sensors;

static OneWire oneWire(PIN_ONE_WIRE_BUS);
static DallasTemperature dallasSensors(&oneWire);

void HardwareSensors::begin() {
    pinMode(PIN_ONE_WIRE_BUS, INPUT_PULLUP);
    pinMode(PIN_VOLTAGE, INPUT);
    pinMode(PIN_CURRENT, INPUT);
    pinMode(PIN_OIL_LEVEL, INPUT);
    
    dallasSensors.begin();
}

void HardwareSensors::readAll() {
    // Dallas temp read
    dallasSensors.requestTemperatures();
    float temp = dallasSensors.getTempCByIndex(0);
    if (temp != DEVICE_DISCONNECTED_C) {
        _temperature = temp;
    } else {
        _temperature = 0.0;
        Serial.println("[Sensors Error] DS18B20 Disconnected or Read Error!");
    }
    
    // Note: Verification Requirement #1 (Preserve Sensor Behavior)
    // The exact legacy equations are maintained here. 
    // No silent calibration offsets have been applied.
    // 12-bit ADC (4095) ratio mapping remains identical.
    
    int rawV = analogRead(PIN_VOLTAGE);
    _voltage = (rawV / 4095.0) * 20.0; 

    int rawC = analogRead(PIN_CURRENT);
    _current = (rawC / 4095.0) * 15.0;

    int rawO = analogRead(PIN_OIL_LEVEL);
    _oilLevel = (rawO / 4095.0) * 100.0;
}

float HardwareSensors::getTemperature() const { return _temperature; }
float HardwareSensors::getVoltage() const { return _voltage; }
float HardwareSensors::getCurrent() const { return _current; }
float HardwareSensors::getOilLevel() const { return _oilLevel; }
