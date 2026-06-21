#ifndef SIMULATOR_H
#define SIMULATOR_H

#include <Arduino.h>

class Simulator {
public:
    void generateData();
    
    float getTemperature() const;
    float getVoltage() const;
    float getCurrent() const;
    float getOilLevel() const;

private:
    float _temperature = 45.0;
    float _voltage = 13.0;
    float _current = 5.0;
    float _oilLevel = 80.0;
};

extern Simulator simulator;

#endif // SIMULATOR_H
