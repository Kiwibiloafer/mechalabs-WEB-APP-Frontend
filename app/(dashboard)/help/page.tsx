"use client";

import { useState } from "react";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function CopyButton({ text, id }: { text: string; id: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      id={`copy-${id}`}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 border-2 border-black bg-white hover:bg-black hover:text-white transition-colors"
      aria-label="Copy to clipboard"
    >
      {copied ? "✓ Copied" : "Copy"}
    </button>
  );
}

function CodeBlock({
  code,
  lang,
  id,
}: {
  code: string;
  lang: string;
  id: string;
}) {
  return (
    <div className="border-2 border-black overflow-hidden">
      <div className="bg-black flex items-center justify-between px-4 py-2">
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#909090]">
          {lang}
        </span>
        <CopyButton text={code} id={id} />
      </div>
      <pre className="bg-[#0d0d0d] text-[#e8e8e8] text-xs font-mono p-4 overflow-x-auto leading-relaxed whitespace-pre">
        {code}
      </pre>
    </div>
  );
}

function SectionAnchor({ id, label }: { id: string; label: string }) {
  return (
    <div id={id} className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
      <span className="text-[10px] font-bold uppercase tracking-widest text-black">
        {label}
      </span>
    </div>
  );
}

// ─── Code Snippets ────────────────────────────────────────────────────────────

const SNIPPET_DEPENDENCIES = `[env:esp32]
platform = espressif32
board   = esp32dev
framework = arduino
lib_deps =
    knolleary/PubSubClient @ ^2.8
    bblanchon/ArduinoJson  @ ^7.0
    adafruit/DHT sensor library @ ^1.4`;

const SNIPPET_MQTT_CONFIG = `// ── Configuration ──────────────────────────────────────────────
const char* WIFI_SSID       = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD   = "YOUR_WIFI_PASSWORD";

const char* MQTT_HOST       = "your-backend.com";   // or IP
const int   MQTT_PORT       = 1883;
const char* DEVICE_ID       = "YOUR-DEVICE-ID";     // from MechaLabs dashboard
const char* DEVICE_SECRET   = "sec_xxxxxxxxxxxxxxxx"; // from MechaLabs dashboard

// MQTT topic macros (using deviceId as username)
#define TOPIC_TELEMETRY  ("mechalabs/v1/devices/" + String(DEVICE_ID) + "/telemetry")
#define TOPIC_STATE      ("mechalabs/v1/devices/" + String(DEVICE_ID) + "/state")
#define TOPIC_CMD        ("mechalabs/v1/devices/" + String(DEVICE_ID) + "/command")
#define TOPIC_CMD_ACK    ("mechalabs/v1/devices/" + String(DEVICE_ID) + "/command/ack")`;

const SNIPPET_WIFI_MQTT = `#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

WiFiClient   espClient;
PubSubClient mqtt(espClient);

void connectWiFi() {
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\\nWiFi OK — IP: " + WiFi.localIP().toString());
}

void connectMQTT() {
  while (!mqtt.connected()) {
    Serial.print("MQTT connecting...");
    if (mqtt.connect(DEVICE_ID, DEVICE_ID, DEVICE_SECRET)) {
      Serial.println("connected");
      mqtt.subscribe(TOPIC_CMD.c_str(), 1); // QoS 1
      sendState("ONLINE");
    } else {
      Serial.printf("failed rc=%d — retry in 5s\\n", mqtt.state());
      delay(5000);
    }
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

  static unsigned long lastTelemetry = 0;
  if (millis() - lastTelemetry > 5000) {   // every 5 s
    sendTelemetry();
    lastTelemetry = millis();
  }
}`;

const SNIPPET_TELEMETRY = `void sendTelemetry() {
  StaticJsonDocument<256> doc;
  doc["timestamp"] = getISO8601();          // optional — server uses receive time if omitted

  JsonObject data = doc.createNestedObject("data");
  data["temperature"] = dht.readTemperature();
  data["humidity"]    = dht.readHumidity();
  data["relay_state"] = digitalRead(RELAY_PIN) == HIGH;

  String payload;
  serializeJson(doc, payload);
  mqtt.publish(TOPIC_TELEMETRY.c_str(), payload.c_str());
}

// Keys in "data" MUST match the datastream keys you configured in the dashboard.`;

const SNIPPET_SEND_STATE = `// Valid values: "ONLINE" | "OFFLINE" | "ERROR" | "MAINTENANCE"
void sendState(const String& status) {
  StaticJsonDocument<128> doc;
  doc["status"]    = status;
  doc["timestamp"] = getISO8601();

  String payload;
  serializeJson(doc, payload);
  mqtt.publish(TOPIC_STATE.c_str(), payload.c_str(), true); // retain = true
}`;

const SNIPPET_COMMAND_HANDLER = `void onCommand(char* topic, byte* payload, unsigned int length) {
  String raw;
  for (unsigned int i = 0; i < length; i++) raw += (char)payload[i];

  StaticJsonDocument<256> doc;
  if (deserializeJson(doc, raw) != DeserializationError::Ok) return;

  String commandId  = doc["commandId"].as<String>();
  String datastream = doc["datastream"].as<String>();
  String value      = doc["value"].as<String>();

  bool ok = false;

  if (datastream == "relay_switch") {
    digitalWrite(RELAY_PIN, value == "true" || value == "1" ? HIGH : LOW);
    ok = true;
  }
  // Add more datastream handlers here...

  // Send ACK
  StaticJsonDocument<128> ack;
  ack["commandId"] = commandId;
  ack["status"]    = ok ? "SUCCESS" : "FAILED";
  ack["timestamp"] = getISO8601();

  String ackPayload;
  serializeJson(ack, ackPayload);
  mqtt.publish(TOPIC_CMD_ACK.c_str(), ackPayload.c_str(), false);
}`;

const SNIPPET_MOSQUITTO_TEST = `# Subscribe to your device telemetry
mosquitto_sub -h YOUR_HOST -u YOUR-DEVICE-ID -P sec_xxx \\
  -t "mechalabs/v1/devices/YOUR-DEVICE-ID/telemetry" -v

# Publish a test state
mosquitto_pub -h YOUR_HOST -u YOUR-DEVICE-ID -P sec_xxx \\
  -t "mechalabs/v1/devices/YOUR-DEVICE-ID/state" \\
  -m '{"status":"ONLINE"}'

# Send a test command from the broker side (simulating backend)
mosquitto_pub -h YOUR_HOST \\
  -t "mechalabs/v1/devices/YOUR-DEVICE-ID/command" \\
  -m '{"commandId":"test-001","datastream":"relay_switch","value":"true"}'`;

// ─── MQTT Topics Table ───────────────────────────────────────────────────────

const TOPICS = [
  {
    topic: "mechalabs/v1/devices/{deviceId}/telemetry",
    direction: "ESP32 → Backend",
    qos: "0",
    description: "Periodic sensor readings. JSON with timestamp + data object.",
  },
  {
    topic: "mechalabs/v1/devices/{deviceId}/state",
    direction: "ESP32 → Backend",
    qos: "1",
    description: "Device status updates: ONLINE, OFFLINE, ERROR, MAINTENANCE.",
  },
  {
    topic: "mechalabs/v1/devices/{deviceId}/command",
    direction: "Backend → ESP32",
    qos: "1",
    description: "Control command from dashboard. Must send ACK after execution.",
  },
  {
    topic: "mechalabs/v1/devices/{deviceId}/command/ack",
    direction: "ESP32 → Backend",
    qos: "1",
    description: "Acknowledge command with commandId and SUCCESS / FAILED status.",
  },
];

// ─── Main Page Component ──────────────────────────────────────────────────────

type TabId = "quickstart" | "mqtt" | "code" | "troubleshoot";

export default function HelpPage() {
  const [tab, setTab] = useState<TabId>("quickstart");

  const tabs: { id: TabId; label: string }[] = [
    { id: "quickstart", label: "Quick Start" },
    { id: "mqtt", label: "MQTT Topics" },
    { id: "code", label: "Code Examples" },
    { id: "troubleshoot", label: "Troubleshooting" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-black">
            Documentation
          </span>
        </div>
        <h1 className="text-3xl font-bold text-black tracking-tight leading-none">
          ESP32 Integration Guide
        </h1>
        <p className="text-sm text-[#6b6b6b] mt-1">
          Connect your ESP32 to MechaLabs via MQTT — quick start, topics, and
          copy-ready code examples.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b-2 border-black flex-wrap">
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`help-tab-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`px-5 py-2.5 text-xs font-bold uppercase tracking-widest border-2 border-b-0 transition-colors -mb-0.5 ${
              tab === t.id
                ? "bg-black text-white border-black"
                : "bg-white text-[#6b6b6b] border-[#d9d9d9] hover:border-black hover:text-black"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Quick Start ── */}
      {tab === "quickstart" && (
        <div className="space-y-6 max-w-3xl">
          <SectionAnchor id="qs-intro" label="Get connected in 5 steps" />

          {[
            {
              n: "1",
              title: "Register & create a device",
              body: (
                <>
                  Log in to MechaLabs and go to{" "}
                  <strong className="text-black">Devices → New Device</strong>.
                  Choose a descriptive Device ID (e.g.{" "}
                  <code className="font-mono text-xs bg-[#f5f5f5] px-1">
                    GARAGE-SENSOR-01
                  </code>
                  ). After creation, copy and save{" "}
                  <strong className="text-black">
                    Device ID + Device Secret
                  </strong>{" "}
                  — the secret is shown <em>once only</em>.
                </>
              ),
            },
            {
              n: "2",
              title: "Configure datastreams",
              body: (
                <>
                  On the device detail page, add{" "}
                  <strong className="text-black">Datastreams</strong> that match
                  the sensor keys you will send in your telemetry JSON (e.g.{" "}
                  <code className="font-mono text-xs bg-[#f5f5f5] px-1">
                    temperature
                  </code>
                  ,{" "}
                  <code className="font-mono text-xs bg-[#f5f5f5] px-1">
                    humidity
                  </code>
                  ,{" "}
                  <code className="font-mono text-xs bg-[#f5f5f5] px-1">
                    relay_switch
                  </code>
                  ).
                </>
              ),
            },
            {
              n: "3",
              title: "Install PlatformIO libraries",
              body: (
                <span>
                  Add the required libraries to your{" "}
                  <code className="font-mono text-xs bg-[#f5f5f5] px-1">
                    platformio.ini
                  </code>{" "}
                  (see <strong>Code Examples → Dependencies</strong> tab).
                </span>
              ),
            },
            {
              n: "4",
              title: "Fill in credentials & flash",
              body: (
                <span>
                  Set{" "}
                  <code className="font-mono text-xs bg-[#f5f5f5] px-1">
                    DEVICE_ID
                  </code>{" "}
                  and{" "}
                  <code className="font-mono text-xs bg-[#f5f5f5] px-1">
                    DEVICE_SECRET
                  </code>{" "}
                  in your sketch config. The MQTT username is your Device ID;
                  the password is your Device Secret. Flash to the board.
                </span>
              ),
            },
            {
              n: "5",
              title: "Verify connection",
              body: (
                <span>
                  Check the device status in the MechaLabs dashboard — it
                  should turn <strong className="text-black">ONLINE</strong>{" "}
                  within seconds. Use the{" "}
                  <strong className="text-black">Monitoring</strong> page to
                  see live telemetry.
                </span>
              ),
            },
          ].map((step) => (
            <div key={step.n} className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-[#f5c400] border-2 border-black flex items-center justify-center font-black text-black text-sm">
                {step.n}
              </div>
              <div className="pt-0.5">
                <p className="font-bold text-black text-sm">{step.title}</p>
                <p className="text-sm text-[#4b4b4b] mt-1 leading-relaxed">
                  {step.body}
                </p>
              </div>
            </div>
          ))}

          {/* Credential tip */}
          <div className="border-l-4 border-[#f5c400] pl-4 py-1 bg-[#fffae8]">
            <p className="text-xs font-bold text-black uppercase tracking-widest mb-1">
              ⚠ Secret lost?
            </p>
            <p className="text-xs text-[#6b6b6b]">
              Go to{" "}
              <strong className="text-black">
                Devices → your device → Device Credentials
              </strong>{" "}
              and click <strong className="text-black">Regenerate Secret</strong>
              . The old secret is immediately invalidated — update the firmware
              before reconnecting.
            </p>
          </div>
        </div>
      )}

      {/* ── MQTT Topics ── */}
      {tab === "mqtt" && (
        <div className="space-y-6 max-w-4xl">
          <SectionAnchor id="mqtt-intro" label="Topic Reference" />
          <p className="text-sm text-[#4b4b4b]">
            All topics follow the pattern:{" "}
            <code className="font-mono text-xs bg-[#f5f5f5] border border-[#d9d9d9] px-2 py-0.5">
              mechalabs/v1/devices/{"{"}{"{"}deviceId{"}"}{"}"}
              /{"{"}{"{"}messageType{"}"}{"}"}{" "}
            </code>
          </p>

          <div className="overflow-x-auto border-2 border-black">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-black text-white">
                  {["Topic", "Direction", "QoS", "Description"].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TOPICS.map((row, i) => (
                  <tr
                    key={row.topic}
                    className={`border-t border-[#e5e5e5] ${
                      i % 2 === 0 ? "bg-white" : "bg-[#fafafa]"
                    }`}
                  >
                    <td className="px-4 py-3">
                      <code className="text-xs font-mono text-black bg-[#f5f5f5] px-1.5 py-0.5 break-all">
                        {row.topic}
                      </code>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 border ${
                          row.direction.startsWith("ESP32")
                            ? "bg-[#e8f5e9] border-[#a5d6a7] text-[#2e7d32]"
                            : "bg-[#e3f2fd] border-[#90caf9] text-[#1565c0]"
                        }`}
                      >
                        {row.direction}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-bold text-black">
                        {row.qos}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4b4b4b]">
                      {row.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Payload examples */}
          <h2 className="text-xs font-bold uppercase tracking-widest text-black mt-4">
            Payload Formats
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                title: "Telemetry",
                id: "payload-telemetry",
                code: `{
  "timestamp": "2024-01-15T10:30:00Z",
  "data": {
    "temperature": 25.5,
    "humidity": 65,
    "relay_state": false
  }
}`,
              },
              {
                title: "State",
                id: "payload-state",
                code: `{
  "status": "ONLINE",
  "timestamp": "2024-01-15T10:30:00Z"
}`,
              },
              {
                title: "Command (received)",
                id: "payload-command",
                code: `{
  "commandId": "550e8400-e29b-41d4-a716-446655440000",
  "datastream": "relay_switch",
  "value": true,
  "timestamp": "2024-01-15T10:30:00Z"
}`,
              },
              {
                title: "Command ACK (sent)",
                id: "payload-ack",
                code: `{
  "commandId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "SUCCESS",
  "timestamp": "2024-01-15T10:30:01Z"
}`,
              },
            ].map((p) => (
              <div key={p.id} className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
                  {p.title}
                </p>
                <CodeBlock code={p.code} lang="JSON" id={p.id} />
              </div>
            ))}
          </div>

          {/* Auth info */}
          <div className="border-2 border-black p-4 bg-white shadow-[4px_4px_0px_#000] mt-4">
            <p className="text-xs font-bold uppercase tracking-widest text-black mb-2">
              MQTT Authentication
            </p>
            <div className="grid grid-cols-2 gap-4 text-xs text-[#4b4b4b]">
              <div>
                <span className="font-bold text-black">Username:</span> your{" "}
                <code className="font-mono bg-[#f5f5f5] px-1">Device ID</code>{" "}
                (e.g. GARAGE-SENSOR-01)
              </div>
              <div>
                <span className="font-bold text-black">Password:</span> your{" "}
                <code className="font-mono bg-[#f5f5f5] px-1">
                  Device Secret
                </code>{" "}
                (e.g. sec_abc123…)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Code Examples ── */}
      {tab === "code" && (
        <div className="space-y-8 max-w-3xl">
          {/* Dependencies */}
          <div className="space-y-2">
            <SectionAnchor id="deps" label="PlatformIO Dependencies" />
            <p className="text-xs text-[#6b6b6b]">
              Add to your{" "}
              <code className="font-mono text-xs bg-[#f5f5f5] px-1">
                platformio.ini
              </code>
              :
            </p>
            <CodeBlock
              code={SNIPPET_DEPENDENCIES}
              lang="platformio.ini"
              id="deps"
            />
          </div>

          {/* Config */}
          <div className="space-y-2">
            <SectionAnchor id="config" label="MQTT Configuration" />
            <p className="text-xs text-[#6b6b6b]">
              Replace values from your MechaLabs device dashboard:
            </p>
            <CodeBlock code={SNIPPET_MQTT_CONFIG} lang="C++ (config)" id="config" />
          </div>

          {/* WiFi + MQTT connect */}
          <div className="space-y-2">
            <SectionAnchor id="connect" label="WiFi + MQTT Connection" />
            <CodeBlock
              code={SNIPPET_WIFI_MQTT}
              lang="C++ (Arduino)"
              id="connect"
            />
          </div>

          {/* Telemetry */}
          <div className="space-y-2">
            <SectionAnchor id="telemetry" label="Sending Telemetry" />
            <CodeBlock
              code={SNIPPET_TELEMETRY}
              lang="C++ (Arduino)"
              id="telemetry"
            />
          </div>

          {/* State */}
          <div className="space-y-2">
            <SectionAnchor id="state" label="Sending State Updates" />
            <CodeBlock
              code={SNIPPET_SEND_STATE}
              lang="C++ (Arduino)"
              id="state"
            />
          </div>

          {/* Command handler */}
          <div className="space-y-2">
            <SectionAnchor id="cmd" label="Handling Commands + ACK" />
            <CodeBlock
              code={SNIPPET_COMMAND_HANDLER}
              lang="C++ (Arduino)"
              id="cmd"
            />
          </div>

          {/* Mosquitto test */}
          <div className="space-y-2">
            <SectionAnchor id="test" label="Testing with mosquitto CLI" />
            <CodeBlock
              code={SNIPPET_MOSQUITTO_TEST}
              lang="bash"
              id="mosquitto-test"
            />
          </div>
        </div>
      )}

      {/* ── Troubleshooting ── */}
      {tab === "troubleshoot" && (
        <div className="space-y-6 max-w-3xl">
          <SectionAnchor id="ts-intro" label="Common Issues" />

          {[
            {
              id: "ts-wifi",
              icon: "📡",
              title: "WiFi connection fails",
              checks: [
                "Double-check SSID and password — they are case-sensitive.",
                "Confirm the ESP32 is within range of the router.",
                "Check router doesn't block 2.4 GHz (ESP32 does not support 5 GHz).",
                "Watch Serial output — WiFi.status() codes are listed in Arduino docs.",
              ],
            },
            {
              id: "ts-mqtt",
              icon: "🔌",
              title: "MQTT connection refused (rc=5)",
              checks: [
                "Verify the MQTT broker host/port are correct.",
                "Confirm Device ID and Device Secret match the dashboard exactly.",
                "rc=5 means bad credentials — regenerate the secret if in doubt.",
                "rc=3 means broker is unreachable — check firewall / port 1883.",
                "Check that the device is not deactivated in the dashboard.",
              ],
            },
            {
              id: "ts-telemetry",
              icon: "📊",
              title: "Telemetry not appearing in dashboard",
              checks: [
                'Topic must be exactly "mechalabs/v1/devices/{deviceId}/telemetry".',
                "Keys inside the data object must match datastream keys you configured.",
                "JSON must be valid — use ArduinoJson, avoid manual string building.",
                "Check backend logs for parsing errors.",
                "Confirm timestamp is ISO 8601 or omit it (server fills it in).",
              ],
            },
            {
              id: "ts-cmd",
              icon: "⚡",
              title: "Commands not received / executed",
              checks: [
                "Confirm mqtt.setCallback(onCommand) is called before connect.",
                'Subscribe to the correct topic after connecting — String(DEVICE_ID) + "/command".',
                "Call mqtt.loop() in the main loop every iteration.",
                "Check the datastream key in the command matches your handler.",
                "Always send a command ACK — backend waits for it.",
              ],
            },
            {
              id: "ts-secret",
              icon: "🔑",
              title: "Lost device secret",
              checks: [
                "Go to Devices → your device → Device Credentials.",
                'Click "Regenerate Secret" and confirm with your account password.',
                "Update the DEVICE_SECRET constant in your firmware.",
                "Re-flash and the device will reconnect with the new credentials.",
              ],
            },
          ].map((issue) => (
            <div
              key={issue.id}
              id={issue.id}
              className="border-2 border-black p-5 space-y-3 shadow-[4px_4px_0px_#000]"
            >
              <p className="font-bold text-black text-sm">
                <span className="mr-2">{issue.icon}</span>
                {issue.title}
              </p>
              <ul className="space-y-1.5">
                {issue.checks.map((c, i) => (
                  <li key={i} className="flex gap-2 text-xs text-[#4b4b4b]">
                    <span className="text-[#f5c400] font-black flex-shrink-0 mt-0.5">
                      →
                    </span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* QoS table */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-black mb-3">
              QoS Quick Reference
            </p>
            <div className="overflow-x-auto border-2 border-black">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-black text-white">
                    {["Message Type", "Recommended QoS", "Reason"].map((h) => (
                      <th
                        key={h}
                        className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Telemetry", "0 — At most once", "High frequency; occasional loss OK"],
                    ["State", "1 — At least once", "Important status update"],
                    ["Command", "1 — At least once", "Must be delivered"],
                    ["Command ACK", "1 — At least once", "Backend waits for confirmation"],
                  ].map(([type, qos, reason], i) => (
                    <tr
                      key={type}
                      className={`border-t border-[#e5e5e5] ${
                        i % 2 === 0 ? "bg-white" : "bg-[#fafafa]"
                      }`}
                    >
                      <td className="px-4 py-3 font-bold text-black text-xs">
                        {type}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#4b4b4b]">
                        {qos}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#6b6b6b]">
                        {reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
