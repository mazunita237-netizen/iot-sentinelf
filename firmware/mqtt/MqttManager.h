#ifndef MQTT_MANAGER_H
#define MQTT_MANAGER_H

#include <Arduino.h>

class MqttManager {
public:
    void begin();
    void loop();
    
    bool isConnected();
    bool publishTelemetry(const String& payload);
    bool publishHeartbeat(const String& payload);
    bool publishAlert(const String& payload);
    bool publishStatus(const String& payload);
    
private:
    void connectWiFi();
    void connectMqtt();
    void processQueue();
    
    unsigned long _lastReconnectAttempt = 0;
    
    // Offline Resilience Buffer
    static const int MAX_QUEUE_SIZE = 50;
    String _publishQueue[MAX_QUEUE_SIZE];
    int _queueCount = 0;
};

extern MqttManager mqtt;

#endif // MQTT_MANAGER_H
