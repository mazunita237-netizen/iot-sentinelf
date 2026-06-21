#include "MqttManager.h"
#include "../config/Config.h"
#include "../device/DeviceIdentity.h"
#include "../provisioning/CommandHandler.h"
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>

MqttManager mqtt;

static WiFiClientSecure wifiClient;
static PubSubClient client(wifiClient);

// Forward declaration of MQTT Callback
void mqttCallback(char* topic, byte* payload, unsigned int length) {
    String payloadStr = "";
    for (unsigned int i = 0; i < length; i++) {
        payloadStr += (char)payload[i];
    }
    String topicStr = String(topic);
    Serial.print("[MQTT Callback] Message arrived on topic: ");
    Serial.println(topicStr);
    commandHandler.processIncomingMessage(topicStr, payloadStr);
}

void MqttManager::begin() {
    connectWiFi();
    connectMqtt();
}

void MqttManager::loop() {
    if (WiFi.status() != WL_CONNECTED) {
        connectWiFi();
    }
    
    if (isConnected()) {
        client.loop();
        processQueue(); // Flush pending messages
    } else {
        unsigned long now = millis();
        if (now - _lastReconnectAttempt > 5000) {
            _lastReconnectAttempt = now;
            connectMqtt();
        }
    }
}

void MqttManager::connectWiFi() {
    if (WiFi.status() == WL_CONNECTED) return;
    
    Serial.print("Connecting to WiFi SSID: ");
    Serial.println(WIFI_SSID);
    
    WiFi.begin(WIFI_SSID, WIFI_PASS);
    
    int attempts = 0;
    while (WiFi.status() != WL_CONNECTED && attempts < 20) {
        delay(500);
        Serial.print(".");
        attempts++;
    }
    
    if (WiFi.status() == WL_CONNECTED) {
        Serial.println("\nWiFi Connected!");
        Serial.print("IP Address: ");
        Serial.println(WiFi.localIP());
    } else {
        Serial.println("\nWiFi Connection failed/timeout. Will retry.");
    }
}

void MqttManager::connectMqtt() {
    if (client.connected()) return;
    
    if (WiFi.status() != WL_CONNECTED) {
        return;
    }
    
    Serial.print("Connecting to MQTT Broker: ");
    Serial.println(MQTT_BROKER);
    
    // Set up secure client properties
    wifiClient.setInsecure(); // Disable SSL cert check for time-independent connection
    client.setServer(MQTT_BROKER, MQTT_PORT);
    client.setCallback(mqttCallback);
    
    String clientId = "Sentinel-" + identity.getDeviceId();
    
    if (client.connect(clientId.c_str(), MQTT_USER, MQTT_PASS)) {
        Serial.println("MQTT Connected Successfully!");
        
        // Subscribe to commands
        String topic = "sentinel/devices/" + identity.getDeviceId() + "/commands";
        client.subscribe(topic.c_str());
        Serial.print("Subscribed to: ");
        Serial.println(topic);
        
        // Publish status
        publishStatus("{\"status\":\"ONLINE\"}");
    } else {
        Serial.print("MQTT Connection failed, state=");
        Serial.println(client.state());
    }
}

bool MqttManager::isConnected() {
    return client.connected();
}

void MqttManager::processQueue() {
    if (_queueCount > 0 && isConnected()) {
        Serial.print("Flushing offline queue. Size: ");
        Serial.println(_queueCount);
        
        String topic = "sentinel/devices/" + identity.getDeviceId() + "/telemetry";
        for (int i = 0; i < _queueCount; i++) {
            client.publish(topic.c_str(), _publishQueue[i].c_str());
        }
        _queueCount = 0; // Clear queue after flushing
    }
}

bool MqttManager::publishTelemetry(const String& payload) {
    if (!isConnected()) {
        // Store in local queue for resilience
        if (_queueCount < MAX_QUEUE_SIZE) {
            _publishQueue[_queueCount++] = payload;
            Serial.println("MQTT Offline. Telemetry queued locally.");
        } else {
            // Drop oldest item, shift left, insert newest
            for (int i = 1; i < MAX_QUEUE_SIZE; i++) {
                _publishQueue[i - 1] = _publishQueue[i];
            }
            _publishQueue[MAX_QUEUE_SIZE - 1] = payload;
            Serial.println("MQTT Offline. Local queue full, dropped oldest item.");
        }
        return false;
    }
    String topic = "sentinel/devices/" + identity.getDeviceId() + "/telemetry";
    return client.publish(topic.c_str(), payload.c_str());
}

bool MqttManager::publishHeartbeat(const String& payload) {
    if (!isConnected()) return false;
    String topic = "sentinel/devices/" + identity.getDeviceId() + "/heartbeat";
    return client.publish(topic.c_str(), payload.c_str());
}

bool MqttManager::publishAlert(const String& payload) {
    if (!isConnected()) return false;
    String topic = "sentinel/devices/" + identity.getDeviceId() + "/alerts";
    return client.publish(topic.c_str(), payload.c_str());
}

bool MqttManager::publishStatus(const String& payload) {
    if (!isConnected()) return false;
    String topic = "sentinel/devices/" + identity.getDeviceId() + "/status";
    return client.publish(topic.c_str(), payload.c_str(), true); // true for retained
}
