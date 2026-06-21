#ifndef HARDWARE_SENSORS_H
#define HARDWARE_SENSORS_H

#include <Arduino.h>

class HardwareSensors {
public:
    void begin();
    void readAll();
    
    float getTemperature() const;
    float getVoltage() const;
    float getCurrent() const;
    float getOilLevel() const;

private:
    float _temperature = 0.0;
    float _voltage = 0.0;
    float _current = 0.0;
    float _oilLevel = 0.0;
};

extern HardwareSensors sensors;

#endif // HARDWARE_SENSORS_H
