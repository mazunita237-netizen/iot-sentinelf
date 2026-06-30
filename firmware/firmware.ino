#include <Arduino.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#define MQTT_MAX_PACKET_SIZE 512
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Preferences.h>

// ==========================================
// 1. CONFIGURATION & STATE DEFINITIONS
// ==========================================

// --- Hardware Pins ---
#define PIN_ONE_WIRE_BUS 4    // DS18B20 Temperature
#define PIN_VOLTAGE      34   // ADC1_CH6
#define PIN_CURRENT      35   // ADC1_CH7
#define PIN_OIL_LEVEL    32   // ADC1_CH4

#define PIN_LED_GREEN    25   // Active
#define PIN_LED_BLUE     26   // Waiting Assignment
#define PIN_LED_YELLOW   27   // Simulation Mode
#define PIN_LED_RED      14   // Fault
#define PIN_BUZZER       12   // Alarm

// --- Timings (ms) ---
#define TELEMETRY_INTERVAL 5000
#define HEARTBEAT_INTERVAL 30000

// --- Thresholds ---
#define THRESHOLD_TEMP_MAX 85.0
#define THRESHOLD_VOLTAGE_MIN 10.0
#define THRESHOLD_VOLTAGE_MAX 16.0
#define THRESHOLD_CURRENT_MAX 9.0
#define THRESHOLD_OIL_MIN 20.0

// --- MQTT & Network Defaults ---
#define WIFI_SSID "Wokwi-GUEST"
#define WIFI_PASS ""
#define MQTT_BROKER "e1b5c232187440178fc0876812dfe78f.s1.eu.hivemq.cloud"
#define MQTT_PORT 8883
#define MQTT_USER "NITA_MAZU"
#define MQTT_PASS "Cupc@ke1"

// --- Firmware Details ---
#define FIRMWARE_VERSION "2.0.0"
#define HARDWARE_VERSION "ESP32-RevA"

enum DeviceState {
    STATE_BOOTING,
    STATE_WAITING_ASSIGNMENT,
    STATE_ACTIVE,
    STATE_SIMULATION,
    STATE_FAULT,
    STATE_OFFLINE
};

// ==========================================
// 2. COMPONENT CLASS DECLARATIONS
// ==========================================

class DeviceIdentity {
public:
    void begin();
    String getDeviceId() const;
    String getAssignedTransformer() const;
    DeviceState getState() const;
    bool isSimulationMode() const;

    void setAssignedTransformer(String transformerId);
    void setState(DeviceState state);
    void setSimulationMode(bool mode);
    void clearAssignment();

private:
    String _deviceId;
    String _assignedTransformer;
    DeviceState _state;
    bool _simulationMode;
    
    void loadFromNVS();
    void saveToNVS();
};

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

class MqttManager {
public:
    void begin();
    void loop();
    bool isConnected();
    bool publishTelemetry(const String& payload);
    bool publishHeartbeat(const String& payload);
    bool publishAlert(const String& payload);
    bool publishStatus(const String& payload);
    void connectWiFi();
    void connectMqtt();

private:
    void processQueue();
    unsigned long _lastReconnectAttempt = 0;
    
    static const int MAX_QUEUE_SIZE = 50;
    String _publishQueue[MAX_QUEUE_SIZE];
    int _queueCount = 0;
};

class CommandHandler {
public:
    void processIncomingMessage(String topic, String payload);
};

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

class Telemetry {
public:
    void begin();
    void process();

private:
    unsigned long _lastTelemetryTime = 0;
    String buildPayload();
};

class Heartbeat {
public:
    void begin();
    void process();

private:
    unsigned long _lastHeartbeatTime = 0;
    String buildPayload();
};

class Logger {
public:
    void begin(long baudRate = 115200);
    void process();

private:
    unsigned long _lastLogTime = 0;
};

// ==========================================
// 3. GLOBAL INSTANCES & SETUP HELPERS
// ==========================================

DeviceIdentity identity;
Simulator simulator;
HardwareSensors sensors;
MqttManager mqtt;
CommandHandler commandHandler;
Alarms alarms;
Telemetry telemetry;
Heartbeat heartbeat;
Logger logger;

static WiFiClientSecure wifiClient;
static PubSubClient client(wifiClient);
static Preferences preferences;
static OneWire oneWire(PIN_ONE_WIRE_BUS);
static DallasTemperature dallasSensors(&oneWire);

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

// ==========================================
// 4. COMPONENT CLASS IMPLEMENTATIONS
// ==========================================

// --- DeviceIdentity ---
void DeviceIdentity::begin() {
    uint64_t mac = ESP.getEfuseMac();
    char buf[16];
    snprintf(buf, sizeof(buf), "DEV%04X", (uint16_t)(mac >> 32));
    _deviceId = String(buf);
    
    _state = STATE_BOOTING;
    _simulationMode = false;

    loadFromNVS();
    
    if (_assignedTransformer.length() > 0 && _assignedTransformer != "null") {
        _state = STATE_ACTIVE;
    } else {
        _state = STATE_WAITING_ASSIGNMENT;
    }
}

void DeviceIdentity::loadFromNVS() {
    preferences.begin("sentinel", true);
    _assignedTransformer = preferences.getString("transformer", "null");
    _simulationMode = preferences.getBool("simMode", false);
    preferences.end();
}

void DeviceIdentity::saveToNVS() {
    preferences.begin("sentinel", false);
    preferences.putString("transformer", _assignedTransformer);
    preferences.putBool("simMode", _simulationMode);
    preferences.end();
}

String DeviceIdentity::getDeviceId() const { return _deviceId; }
String DeviceIdentity::getAssignedTransformer() const { return _assignedTransformer; }
DeviceState DeviceIdentity::getState() const { return _state; }
bool DeviceIdentity::isSimulationMode() const { return _simulationMode; }

void DeviceIdentity::setAssignedTransformer(String transformerId) {
    _assignedTransformer = transformerId;
    saveToNVS();
}

void DeviceIdentity::setState(DeviceState state) { _state = state; }

void DeviceIdentity::setSimulationMode(bool mode) {
    _simulationMode = mode;
    saveToNVS();
}

void DeviceIdentity::clearAssignment() {
    _assignedTransformer = "null";
    saveToNVS();
    _state = STATE_WAITING_ASSIGNMENT;
}

// --- Simulator ---
void Simulator::generateData() {
    _temperature += random(-20, 21) / 10.0;
    _voltage += random(-5, 6) / 10.0;
    _current += random(-10, 11) / 10.0;
    _oilLevel += random(-1, 2) / 10.0;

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

// --- HardwareSensors ---
void HardwareSensors::begin() {
    pinMode(PIN_ONE_WIRE_BUS, INPUT_PULLUP);
    pinMode(PIN_VOLTAGE, INPUT);
    pinMode(PIN_CURRENT, INPUT);
    pinMode(PIN_OIL_LEVEL, INPUT);
    
    dallasSensors.begin();
}

void HardwareSensors::readAll() {
    dallasSensors.requestTemperatures();
    float temp = dallasSensors.getTempCByIndex(0);
    if (temp != DEVICE_DISCONNECTED_C) {
        _temperature = temp;
    } else {
        _temperature = 0.0;
        Serial.println("[Sensors Error] DS18B20 Disconnected or Read Error!");
    }
    
    int rawV = analogRead(PIN_VOLTAGE);
    _voltage = (rawV / 4095.0) * 20.0; 

    int rawC = analogRead(PIN_CURRENT);
    _current = (rawC / 4095.0) * 15.0;

    int rawO = analogRead(PIN_OIL_LEVEL);
    _oilLevel = (rawO / 4095.0) * 100.0;
}

float HardwareSensors::getTemperature() const { return _temperature; }
float HardwareSensors::getVoltage() const { return _voltage; }
float HardwareSensors::getCurrent() const { return _current; }
float HardwareSensors::getOilLevel() const { return _oilLevel; }

// --- MqttManager ---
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
        processQueue();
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
    
    if (WiFi.status() != WL_CONNECTED) return;
    
    Serial.print("Connecting to MQTT Broker: ");
    Serial.println(MQTT_BROKER);
    
    wifiClient.setInsecure();
    client.setBufferSize(512);
    client.setServer(MQTT_BROKER, MQTT_PORT);
    client.setCallback(mqttCallback);
    
    String clientId = "Sentinel-" + identity.getDeviceId();
    
    if (client.connect(clientId.c_str(), MQTT_USER, MQTT_PASS)) {
        Serial.println("MQTT Connected Successfully!");
        
        String topic = "sentinel/devices/" + identity.getDeviceId() + "/commands";
        client.subscribe(topic.c_str());
        Serial.print("Subscribed to: ");
        Serial.println(topic);
        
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
        _queueCount = 0;
    }
}

bool MqttManager::publishTelemetry(const String& payload) {
    if (!isConnected()) {
        if (_queueCount < MAX_QUEUE_SIZE) {
            _publishQueue[_queueCount++] = payload;
            Serial.println("MQTT Offline. Telemetry queued locally.");
        } else {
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
    return client.publish(topic.c_str(), payload.c_str(), true);
}

// --- CommandHandler ---
void CommandHandler::processIncomingMessage(String topic, String payload) {
    StaticJsonDocument<384> doc;
    DeserializationError error = deserializeJson(doc, payload);
    
    if (error) {
        Serial.print("Failed to parse command JSON: ");
        Serial.println(error.c_str());
        return;
    }
    
    const char* command = doc["command"];
    if (!command) return;
    
    String cmdStr = String(command);
    Serial.print("Received command: ");
    Serial.println(cmdStr);
    
    if (cmdStr == "ASSIGN_TRANSFORMER") {
        const char* tId = doc["transformerId"];
        if (tId) {
            identity.setAssignedTransformer(String(tId));
            identity.setState(STATE_ACTIVE);
            Serial.print("> Assigned to transformer: ");
            Serial.println(tId);
        } else {
            Serial.println("> Error: ASSIGN_TRANSFORMER command missing transformerId");
        }
    }
    else if (cmdStr == "UNASSIGN") {
        identity.clearAssignment();
        Serial.println("> Device unassigned");
    }
    else if (cmdStr == "ENABLE_SIMULATION") {
        identity.setSimulationMode(true);
        if (identity.getState() == STATE_ACTIVE) {
            identity.setState(STATE_SIMULATION);
        }
        Serial.println("> Simulation mode enabled");
    }
    else if (cmdStr == "DISABLE_SIMULATION") {
        identity.setSimulationMode(false);
        if (identity.getState() == STATE_SIMULATION) {
            identity.setState(STATE_ACTIVE);
        }
        Serial.println("> Simulation mode disabled");
    }
    else if (cmdStr == "FORCE_SIMULATION") {
        identity.setSimulationMode(true);
        identity.setState(STATE_SIMULATION);
        Serial.println("> Forced Simulation mode");
    }
}

// --- Alarms ---
void Alarms::begin() {
    pinMode(PIN_LED_GREEN, OUTPUT);
    pinMode(PIN_LED_BLUE, OUTPUT);
    pinMode(PIN_LED_YELLOW, OUTPUT);
    pinMode(PIN_LED_RED, OUTPUT);
    pinMode(PIN_BUZZER, OUTPUT);
}

void Alarms::process() {
    evaluateThresholds();
    updateLEDs();
    updateBuzzer();
}

void Alarms::evaluateThresholds() {
    float temp = identity.isSimulationMode() ? simulator.getTemperature() : sensors.getTemperature();
    float volt = identity.isSimulationMode() ? simulator.getVoltage() : sensors.getVoltage();
    float curr = identity.isSimulationMode() ? simulator.getCurrent() : sensors.getCurrent();
    float oil  = identity.isSimulationMode() ? simulator.getOilLevel() : sensors.getOilLevel();

    _faultActive = false;
    if (temp > THRESHOLD_TEMP_MAX) _faultActive = true;
    if (volt < THRESHOLD_VOLTAGE_MIN || volt > THRESHOLD_VOLTAGE_MAX) _faultActive = true;
    if (curr > THRESHOLD_CURRENT_MAX) _faultActive = true;
    if (oil < THRESHOLD_OIL_MIN) _faultActive = true;

    if (_faultActive && identity.getState() == STATE_ACTIVE) {
        identity.setState(STATE_FAULT);
    } else if (!_faultActive && identity.getState() == STATE_FAULT) {
        identity.setState(STATE_ACTIVE);
    }
}

void Alarms::updateLEDs() {
    digitalWrite(PIN_LED_GREEN, LOW);
    digitalWrite(PIN_LED_BLUE, LOW);
    digitalWrite(PIN_LED_YELLOW, LOW);
    digitalWrite(PIN_LED_RED, LOW);

    switch(identity.getState()) {
        case STATE_WAITING_ASSIGNMENT:
            digitalWrite(PIN_LED_BLUE, HIGH);
            break;
        case STATE_ACTIVE:
            digitalWrite(PIN_LED_GREEN, HIGH);
            break;
        case STATE_SIMULATION:
            digitalWrite(PIN_LED_YELLOW, HIGH);
            break;
        case STATE_FAULT:
            digitalWrite(PIN_LED_RED, HIGH);
            break;
        default:
            break;
    }
}

void Alarms::updateBuzzer() {
    if (identity.getState() == STATE_FAULT) {
        if (millis() - _lastBuzzerToggle > 500) {
            _lastBuzzerToggle = millis();
            _buzzerState = !_buzzerState;
            digitalWrite(PIN_BUZZER, _buzzerState ? HIGH : LOW);
        }
    } else {
        digitalWrite(PIN_BUZZER, LOW);
    }
}

// --- Telemetry ---
void Telemetry::begin() {
    _lastTelemetryTime = millis();
}

void Telemetry::process() {
    if (millis() - _lastTelemetryTime >= TELEMETRY_INTERVAL) {
        _lastTelemetryTime = millis();
        
        if (identity.isSimulationMode()) {
            simulator.generateData();
        } else {
            sensors.readAll();
        }
        
        String payload = buildPayload();
        
        if (identity.getState() == STATE_ACTIVE || identity.getState() == STATE_SIMULATION || identity.getState() == STATE_FAULT) {
            mqtt.publishTelemetry(payload);
        }
    }
}

String Telemetry::buildPayload() {
    float temp = identity.isSimulationMode() ? simulator.getTemperature() : sensors.getTemperature();
    float volt = identity.isSimulationMode() ? simulator.getVoltage() : sensors.getVoltage();
    float curr = identity.isSimulationMode() ? simulator.getCurrent() : sensors.getCurrent();
    float oil  = identity.isSimulationMode() ? simulator.getOilLevel() : sensors.getOilLevel();

    StaticJsonDocument<384> doc;
    doc["deviceId"] = identity.getDeviceId();
    doc["assignedTransformer"] = identity.getAssignedTransformer();
    doc["temperature"] = temp;
    doc["voltage"] = volt;
    doc["current"] = curr;
    doc["oilLevel"] = oil;
    
    if (identity.getState() == STATE_FAULT) {
        JsonArray alarmsArr = doc.createNestedArray("alarms");
        if (temp > THRESHOLD_TEMP_MAX) alarmsArr.add("OVER_TEMPERATURE");
        if (volt < THRESHOLD_VOLTAGE_MIN) alarmsArr.add("UNDER_VOLTAGE");
        if (volt > THRESHOLD_VOLTAGE_MAX) alarmsArr.add("OVER_VOLTAGE");
        if (curr > THRESHOLD_CURRENT_MAX) alarmsArr.add("OVER_CURRENT");
        if (oil < THRESHOLD_OIL_MIN) alarmsArr.add("UNDER_OIL_LEVEL");
    }

    String json;
    serializeJson(doc, json);
    return json;
}

// --- Heartbeat ---
void Heartbeat::begin() {
    _lastHeartbeatTime = millis();
}

void Heartbeat::process() {
    if (millis() - _lastHeartbeatTime >= HEARTBEAT_INTERVAL) {
        _lastHeartbeatTime = millis();
        
        String payload = buildPayload();
        mqtt.publishHeartbeat(payload);
    }
}

String Heartbeat::buildPayload() {
    StaticJsonDocument<384> doc;
    doc["deviceId"] = identity.getDeviceId();
    doc["wifi"] = (WiFi.status() == WL_CONNECTED);
    doc["mqtt"] = mqtt.isConnected();
    doc["mode"] = identity.isSimulationMode() ? "SIMULATION" : "LIVE";
    doc["assignment"] = identity.getAssignedTransformer();
    doc["firmware"] = FIRMWARE_VERSION;
    doc["uptime"] = millis() / 1000;

    String json;
    serializeJson(doc, json);
    return json;
}

// --- Logger ---
void Logger::begin(long baudRate) {
    Serial.begin(baudRate);
    Serial.println("\n\n--- IoT Sentinel Firmware Booting ---");
}

void Logger::process() {
    if (millis() - _lastLogTime >= 10000) {
        _lastLogTime = millis();
        
        Serial.println("==================================");
        Serial.print("Device ID: "); Serial.println(identity.getDeviceId());
        Serial.print("State: "); Serial.println(identity.getState());
        Serial.print("Transformer: "); Serial.println(identity.getAssignedTransformer());
        Serial.print("Mode: "); Serial.println(identity.isSimulationMode() ? "SIMULATION" : "LIVE");
        Serial.print("MQTT Connected: "); Serial.println(mqtt.isConnected() ? "YES" : "NO");
        Serial.println("==================================");
    }

    if (Serial.available() > 0) {
        String cmd = Serial.readStringUntil('\n');
        cmd.trim();
        if (cmd == "assign") {
            identity.setAssignedTransformer("TR_LOCAL");
            identity.setState(STATE_ACTIVE);
            Serial.println("> Forced Local Assignment");
        } else if (cmd == "simulate") {
            identity.setSimulationMode(true);
            identity.setState(STATE_SIMULATION);
            Serial.println("> Forced Simulation Mode");
        } else if (cmd == "status") {
            _lastLogTime = 0;
            Serial.println("> Status Requested");
        } else if (cmd == "reboot") {
            Serial.println("> Rebooting...");
            ESP.restart();
        }
    }
}

// ==========================================
// 5. MAIN SETUP & LOOP FUNCTIONS
// ==========================================

void setup() {
    logger.begin(115200);
    sensors.begin();
    alarms.begin();
    identity.begin();
    mqtt.begin();
    telemetry.begin();
    heartbeat.begin();
    Serial.println("Initialization complete. Entering non-blocking loop.");
}

void loop() {
    mqtt.loop();
    telemetry.process();
    heartbeat.process();
    alarms.process();
    logger.process();
}
