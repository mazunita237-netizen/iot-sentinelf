#ifndef LOGGER_H
#define LOGGER_H

#include <Arduino.h>

class Logger {
public:
    void begin(long baudRate = 115200);
    void process();

private:
    unsigned long _lastLogTime = 0;
};

extern Logger logger;

#endif // LOGGER_H
