#ifndef CONFIG_H
#define CONFIG_H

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

// --- Thresholds (Example Defaults) ---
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

#endif // CONFIG_H
