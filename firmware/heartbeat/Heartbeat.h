#ifndef HEARTBEAT_H
#define HEARTBEAT_H

#include <Arduino.h>

class Heartbeat {
public:
    void begin();
    void process();

private:
    unsigned long _lastHeartbeatTime = 0;
    String buildPayload();
};

extern Heartbeat heartbeat;

#endif // HEARTBEAT_H
