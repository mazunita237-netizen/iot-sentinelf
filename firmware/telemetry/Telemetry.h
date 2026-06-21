#ifndef TELEMETRY_H
#define TELEMETRY_H

#include <Arduino.h>

class Telemetry {
public:
    void begin();
    void process();

private:
    unsigned long _lastTelemetryTime = 0;
    String buildPayload();
};

extern Telemetry telemetry;

#endif // TELEMETRY_H
