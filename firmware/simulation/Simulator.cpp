#include "Simulator.h"

Simulator simulator;

void Simulator::generateData() {
    // Generate realistic fluctuating data
    _temperature += random(-20, 21) / 10.0; // +/- 2.0
    _voltage += random(-5, 6) / 10.0;       // +/- 0.5
    _current += random(-10, 11) / 10.0;     // +/- 1.0
    _oilLevel += random(-1, 2) / 10.0;      // +/- 0.1

    // Bounds checking
    if (_temperature < 35.0) _temperature = 35.0;
    if (_temperature > 85.0) _temperature = 85.0;
    
    if (_voltage < 10.0) _voltage = 10.0;
    if (_voltage > 16.0) _voltage = 16.0;

    if (_current < 2.0) _current = 2.0;
    if (_current > 9.0) _current = 9.0;

    if (_oilLevel < 20.0) _oilLevel = 20.0;
    if (_oilLevel > 100.0) _oilLevel = 100.0;
}

float Simulator::getTemperature() const { return _temperature; }
float Simulator::getVoltage() const { return _voltage; }
float Simulator::getCurrent() const { return _current; }
float Simulator::getOilLevel() const { return _oilLevel; }
