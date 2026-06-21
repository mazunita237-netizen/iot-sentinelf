#ifndef COMMAND_HANDLER_H
#define COMMAND_HANDLER_H

#include <Arduino.h>

class CommandHandler {
public:
    void processIncomingMessage(String topic, String payload);
};

extern CommandHandler commandHandler;

#endif // COMMAND_HANDLER_H
