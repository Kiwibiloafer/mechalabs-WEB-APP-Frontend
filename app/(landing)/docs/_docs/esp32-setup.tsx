import {
  DocHeading1, DocHeading2, DocHeading3, DocParagraph, DocList, DocListItem,
  CodeBlock, Callout, InlineCode, PrevNextNav, DocTable, Badge,
} from "../_components/DocComponents";

export function Esp32SetupDoc() {
  return (
    <>
      <div className="flex items-center gap-3 mb-8">
        <Badge>Hardware Integration</Badge>
      </div>

      <DocHeading1>ESP32 Setup Guide</DocHeading1>
      <DocParagraph>
        End-to-end integration guide for ESP32 microcontrollers with MechaLabs Cloud using MQTT,
        real-time bidirectional telemetry, NTP time sync, and actuator command execution.
      </DocParagraph>

      <DocHeading2 id="protocol-overview">Protocol Overview</DocHeading2>
      <CodeBlock>{`
                  +---------------------------------------+
                  |     MechaLabs Cloud Platform         |
                  |  [ REST API ]   [ WebSocket Server ] |
                  +-------------------+-------------------+
                                      | Internal Event Bus
                                      v
                          +-----------------------+
                          | Mosquitto MQTT Broker |
                          |       Port 1883       |
                          +-----------+-----------+
                                      ^
             MQTT (Credentials:       |
             User: deviceId,          |
             Pass: deviceSecret)      |
                                      v
                          +-----------------------+
                          |      ESP32 Board      |
                          |  - DHT11 Sensor (D4)  |
                          |  - Relay / LED (D2)   |
                          +-----------------------+`}</CodeBlock>

      <DocHeading2 id="auto-provisioning">Automatic Credential Provisioning</DocHeading2>
      <DocParagraph>
        When a device is created via REST API (<InlineCode>POST /api/v1/devices</InlineCode>):
      </DocParagraph>
      <DocList>
        <DocListItem>
          Backend generates a unique <InlineCode>deviceId</InlineCode> and secure plaintext <InlineCode>deviceSecret</InlineCode>
        </DocListItem>
        <DocListItem>
          Backend hashes the secret and updates Mosquitto&apos;s password file via container IPC with a <InlineCode>SIGHUP</InlineCode> reload
        </DocListItem>
        <DocListItem>
          <strong className="text-white">Your device can connect immediately</strong> — no manual broker configuration required
        </DocListItem>
      </DocList>

      <DocHeading2 id="required-libraries">Required Arduino Libraries</DocHeading2>
      <DocList>
        <DocListItem><strong className="text-white">PubSubClient</strong> by Nick O&apos;Leary (v2.8+)</DocListItem>
        <DocListItem><strong className="text-white">ArduinoJson</strong> by Benoît Blanchon (v6.x)</DocListItem>
        <DocListItem><strong className="text-white">DHT sensor library</strong> by Adafruit + Unified Sensor</DocListItem>
        <DocListItem>Built-in ESP32: <InlineCode>WiFi.h</InlineCode>, <InlineCode>WiFiUdp.h</InlineCode>, <InlineCode>time.h</InlineCode></DocListItem>
      </DocList>

      <DocHeading2 id="platformio-config">PlatformIO Config</DocHeading2>
      <CodeBlock language="ini" filename="platformio.ini">{`
[env:esp32dev]
platform = espressif32
board = esp32dev
framework = arduino
monitor_speed = 115200
lib_deps =
    knolleary/PubSubClient@^2.8
    bblanchon/ArduinoJson@^6.21.4
    adafruit/DHT sensor library@^1.4.4
    adafruit/Adafruit Unified Sensor@^1.1.9`}</CodeBlock>

      <DocHeading2 id="full-firmware">Complete Reference Firmware</DocHeading2>
      <Callout type="info">
        This is the official, field-tested reference firmware. Replace the credentials block with your device values.
      </Callout>
      <CodeBlock language="cpp" filename="mechalabs-esp32.ino">{`
#include <WiFi.h>
#include <WiFiUdp.h>
#include <time.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <DHT.h>

#define DHT_PIN  4
#define DHT_TYPE DHT11
#define LED_PIN  2

DHT dht(DHT_PIN, DHT_TYPE);

// ── WiFi Credentials ──────────────────────────────────
const char* ssid         = "YOUR_WIFI_SSID";
const char* wifiPassword = "YOUR_WIFI_PASSWORD";

// ── MQTT Credentials (from MechaLabs dashboard) ───────
const char* mqttServer   = "192.168.1.100";   // Backend IP
const int   mqttPort     = 1883;
const char* deviceId     = "DEV-XXXXXXXX";
const char* mqttUser     = deviceId;
const char* mqttPassword = "sec_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";

// ── Runtime State ─────────────────────────────────────
String telemetryTopic, commandTopic, stateTopic, ackTopic;
WiFiClient espClient;
PubSubClient client(espClient);
unsigned long lastSensorRead = 0;
const unsigned long sensorInterval = 5000;
float temperature = 0.0, humidity = 0.0;
bool ledState = false;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  dht.begin();

  telemetryTopic = "mechalabs/v1/devices/" + String(deviceId) + "/telemetry";
  commandTopic   = "mechalabs/v1/devices/" + String(deviceId) + "/command";
  stateTopic     = "mechalabs/v1/devices/" + String(deviceId) + "/state";
  ackTopic       = "mechalabs/v1/devices/" + String(deviceId) + "/command/ack";

  connectWiFi();
  syncNTP();
  client.setServer(mqttServer, mqttPort);
  client.setCallback(mqttCallback);
  connectMQTT();
}

void loop() {
  if (!client.connected()) connectMQTT();
  client.loop();

  if (millis() - lastSensorRead >= sensorInterval) {
    lastSensorRead = millis();
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    if (!isnan(t) && !isnan(h)) {
      temperature = t; humidity = h;
      sendTelemetry();
    }
  }
}`}</CodeBlock>

      <DocHeading2 id="datastream-setup">Datastream Setup</DocHeading2>
      <DocTable
        headers={["Key", "Name", "Data Type", "Unit", "Category", "Direction"]}
        rows={[
          ["temperature", "Room Temperature", "DOUBLE", "°C", "SENSOR", "READ"],
          ["humidity", "Relative Humidity", "DOUBLE", "%", "SENSOR", "READ"],
          ["relay_state", "Relay/LED Status", "BOOLEAN", "—", "ACTUATOR", "READ"],
          ["relay_switch", "Relay Switch Control", "BOOLEAN", "—", "ACTUATOR", "WRITE"],
        ]}
      />

      <DocHeading2 id="troubleshooting">Troubleshooting</DocHeading2>
      <DocTable
        headers={["RC Code", "Meaning", "Fix"]}
        rows={[
          ["-2", "Connection timeout", "Verify broker IP and port 1883 is open"],
          ["4", "Bad credentials", "Check deviceId and deviceSecret match exactly"],
          ["5", "Unauthorized", "Ensure device ACL allows this deviceId"],
        ]}
      />

      <PrevNextNav
        prev={{ label: "Architecture Overview", slug: "architecture" }}
        next={{ label: "Wiring Reference", slug: "wiring-reference" }}
      />
    </>
  );
}
