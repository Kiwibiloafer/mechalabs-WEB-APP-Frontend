"use client";

import { Tag, Code } from "../shared/HelpUI";

const DEPS = `[env:esp32]
platform = espressif32
board   = esp32dev
framework = arduino
lib_deps =
    knolleary/PubSubClient @ ^2.8
    bblanchon/ArduinoJson  @ ^7.0
    adafruit/DHT sensor library @ ^1.4`;

const CONFIG = `const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
const char* MQTT_HOST     = "your-backend.com";  // IP or domain
const int   MQTT_PORT     = 1883;
const char* DEVICE_ID     = "YOUR-DEVICE-ID";    // from dashboard
const char* DEVICE_SECRET = "sec_xxxxxxxxxxxxxxxx";

// Topics — built from DEVICE_ID
String TOPIC_TELEMETRY = "mechalabs/v1/devices/" + String(DEVICE_ID) + "/telemetry";
String TOPIC_STATE     = "mechalabs/v1/devices/" + String(DEVICE_ID) + "/state";
String TOPIC_CMD       = "mechalabs/v1/devices/" + String(DEVICE_ID) + "/command";
String TOPIC_CMD_ACK   = "mechalabs/v1/devices/" + String(DEVICE_ID) + "/command/ack";`;

const CONNECT = `#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

WiFiClient espClient;
PubSubClient mqtt(espClient);

void connectWiFi() {
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) delay(500);
}

void connectMQTT() {
  while (!mqtt.connected()) {
    if (mqtt.connect(DEVICE_ID, DEVICE_ID, DEVICE_SECRET)) {
      mqtt.subscribe(TOPIC_CMD.c_str(), 1);
      sendState("ONLINE");
    } else delay(5000);
  }
}

void setup() {
  Serial.begin(115200);
  mqtt.setServer(MQTT_HOST, MQTT_PORT);
  mqtt.setCallback(onCommand);
  connectWiFi();
  connectMQTT();
}

void loop() {
  if (!mqtt.connected()) connectMQTT();
  mqtt.loop();
  static unsigned long last = 0;
  if (millis() - last > 5000) { sendTelemetry(); last = millis(); }
}`;

const TELEMETRY = `void sendTelemetry() {
  StaticJsonDocument<256> doc;
  doc["timestamp"] = time(nullptr);        // Unix epoch, or omit

  JsonObject data = doc.createNestedObject("data");
  data["temperature"] = dht.readTemperature();
  data["humidity"]    = dht.readHumidity();
  data["relay_state"] = digitalRead(RELAY_PIN) == HIGH;

  String payload;
  serializeJson(doc, payload);
  mqtt.publish(TOPIC_TELEMETRY.c_str(), payload.c_str());
}
// ⚠ JSON keys inside "data" must match Datastream Keys you configured in the dashboard.`;

const STATE = `// Valid: "ONLINE" | "OFFLINE" | "ERROR" | "MAINTENANCE"
void sendState(const String& status) {
  StaticJsonDocument<128> doc;
  doc["status"]    = status;
  doc["timestamp"] = (unsigned long)time(nullptr);
  String payload;
  serializeJson(doc, payload);
  mqtt.publish(TOPIC_STATE.c_str(), payload.c_str(), true); // retain=true
}`;

const CMD = `void onCommand(char* topic, byte* payload, unsigned int length) {
  String raw;
  for (unsigned int i = 0; i < length; i++) raw += (char)payload[i];

  StaticJsonDocument<256> doc;
  if (deserializeJson(doc, raw) != DeserializationError::Ok) return;

  String commandId  = doc["commandId"].as<String>();
  String datastream = doc["datastream"].as<String>();
  String value      = doc["value"].as<String>();
  bool ok = false;

  if (datastream == "relay_switch" || datastream == "led_state") {
    bool on = (value == "true" || value == "1");
    digitalWrite(RELAY_PIN, on ? HIGH : LOW);
    ok = true;
  }

  // Send ACK
  StaticJsonDocument<128> ack;
  ack["commandId"] = commandId;
  ack["status"]    = ok ? "SUCCESS" : "FAILED";
  ack["timestamp"] = (unsigned long)time(nullptr);
  String a; serializeJson(ack, a);
  mqtt.publish(TOPIC_CMD_ACK.c_str(), a.c_str());
}`;

const CLI_TEST = `# Subscribe to telemetry
mosquitto_sub -h YOUR_HOST -u YOUR-DEVICE-ID -P sec_xxx \\
  -t "mechalabs/v1/devices/YOUR-DEVICE-ID/telemetry" -v

# Publish state
mosquitto_pub -h YOUR_HOST -u YOUR-DEVICE-ID -P sec_xxx \\
  -t "mechalabs/v1/devices/YOUR-DEVICE-ID/state" -m '{"status":"ONLINE"}'

# Send a test command
mosquitto_pub -h YOUR_HOST \\
  -t "mechalabs/v1/devices/YOUR-DEVICE-ID/command" \\
  -m '{"commandId":"test-001","datastream":"relay_switch","value":"true"}'`;

const CODE_SECTIONS = [
  { tag: "PlatformIO Dependencies", desc: "Add to platformio.ini:", code: DEPS, lang: "platformio.ini", id: "deps" },
  { tag: "MQTT Configuration", desc: "Replace values from your device dashboard:", code: CONFIG, lang: "C++ (config)", id: "config" },
  { tag: "WiFi + MQTT Connection", desc: "", code: CONNECT, lang: "C++ (Arduino)", id: "connect" },
  { tag: "Sending Telemetry", desc: "", code: TELEMETRY, lang: "C++ (Arduino)", id: "telemetry" },
  { tag: "Sending State Updates", desc: "", code: STATE, lang: "C++ (Arduino)", id: "state" },
  { tag: "Handling Commands + ACK", desc: "", code: CMD, lang: "C++ (Arduino)", id: "cmd" },
  { tag: "Testing with mosquitto CLI", desc: "", code: CLI_TEST, lang: "bash", id: "cli" },
];

export function CodeExampleTab() {
  return (
    <div className="space-y-8 max-w-3xl">
      {CODE_SECTIONS.map((s) => (
        <div key={s.id} className="space-y-2">
          <Tag label={s.tag} />
          {s.desc && <p className="text-xs text-[#6b6b6b]">{s.desc}</p>}
          <Code code={s.code} lang={s.lang} id={s.id} />
        </div>
      ))}
    </div>
  );
}

export default CodeExampleTab;
