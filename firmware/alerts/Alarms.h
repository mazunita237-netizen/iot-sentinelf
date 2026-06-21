#ifndef ALARMS_H
#define ALARMS_H

#include <Arduino.h>

class Alarms {
public:
    void begin();
    void process();

private:
    void evaluateThresholds();
    void updateLEDs();
    void updateBuzzer();

    bool _faultActive = false;
    unsigned long _lastBuzzerToggle = 0;
    bool _buzzerState = false;
};

extern Alarms alarms;

#endif // ALARMS_H
