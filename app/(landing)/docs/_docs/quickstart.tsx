import {
  DocHeading1, DocHeading2, DocHeading3, DocParagraph, DocList, DocListItem,
  DocOrderedItem, CodeBlock, Callout, InlineCode, PrevNextNav, Badge,
} from "../_components/DocComponents";

export function QuickstartDoc() {
  return (
    <>
      <div className="flex items-center gap-3 mb-8">
        <Badge>Getting Started</Badge>
        <Badge variant="get">5 min</Badge>
      </div>

      <DocHeading1>Quick Start</DocHeading1>
      <DocParagraph>
        Get your first ESP32 device streaming telemetry to the MechaLabs dashboard in under 5 minutes.
      </DocParagraph>

      <DocHeading2 id="step-1">Step 1 — Create an account</DocHeading2>
      <DocParagraph>
        Register at <InlineCode>/register</InlineCode>. Your account is automatically assigned the{" "}
        <InlineCode>USER</InlineCode> role with read, create, and control permissions on your own devices.
      </DocParagraph>

      <DocHeading2 id="step-2">Step 2 — Register a device</DocHeading2>
      <DocParagraph>
        From the dashboard, click <strong className="text-white">+ Add Device</strong> and fill in your device details. Or use the REST API:
      </DocParagraph>
      <CodeBlock language="http" filename="POST /api/v1/devices">{`
POST /api/v1/devices
Authorization: Bearer <your_access_token>
Content-Type: application/json

{
  "deviceId": "ESP32-FACTORY-001",
  "name": "Factory Temperature Node",
  "description": "DHT11 sensor on assembly line A"
}`}</CodeBlock>

      <DocParagraph>
        The response includes <InlineCode>deviceId</InlineCode> and <InlineCode>deviceSecret</InlineCode> — your MQTT credentials:
      </DocParagraph>
      <CodeBlock language="json">{`
{
  "success": true,
  "data": {
    "device": { "id": "uuid", "deviceId": "ESP32-FACTORY-001", "status": "OFFLINE" },
    "credentials": {
      "deviceId": "ESP32-FACTORY-001",
      "deviceSecret": "sec_749d11c961316bc57991e3101c01718c"
    }
  }
}`}</CodeBlock>

      <Callout type="warning">
        Save your <InlineCode>deviceSecret</InlineCode> now. It is displayed once and never stored in plaintext.
        Use <InlineCode>POST /devices/:id/regenerate-secret</InlineCode> to rotate if lost.
      </Callout>

      <DocHeading2 id="step-3">Step 3 — Define datastreams</DocHeading2>
      <DocParagraph>
        Declare what your device will publish. Datastream keys must match your firmware&apos;s JSON payload keys.
      </DocParagraph>
      <CodeBlock language="http" filename="POST /api/v1/devices/:id/datastreams">{`
POST /api/v1/devices/ESP32-FACTORY-001/datastreams
Authorization: Bearer <token>
Content-Type: application/json

{
  "key": "temperature",
  "name": "Temperature",
  "dataType": "DOUBLE",
  "unit": "°C",
  "category": "SENSOR",
  "direction": "READ"
}`}</CodeBlock>

      <DocHeading2 id="step-4">Step 4 — Flash your ESP32</DocHeading2>
      <DocParagraph>
        Copy your credentials into the firmware and flash to your board:
      </DocParagraph>
      <CodeBlock language="cpp" filename="config.h">{`
const char* mqttServer   = "YOUR_BACKEND_IP";   // e.g. 192.168.1.100
const int   mqttPort     = 1883;
const char* deviceId     = "ESP32-FACTORY-001";
const char* mqttUser     = deviceId;
const char* mqttPassword = "sec_749d11c961316bc57991e3101c01718c";`}</CodeBlock>

      <Callout type="info">
        See the full firmware reference in{" "}
        <a href="/docs/esp32-setup" className="text-[#f5c400] underline hover:text-white">
          ESP32 Setup Guide →
        </a>
      </Callout>

      <DocHeading2 id="step-5">Step 5 — Watch it live</DocHeading2>
      <DocParagraph>
        Open your device dashboard. As soon as your ESP32 publishes to:
      </DocParagraph>
      <CodeBlock language="mqtt">{`
mechalabs/v1/devices/ESP32-FACTORY-001/telemetry`}</CodeBlock>
      <DocParagraph>
        The dashboard updates in real-time via WebSocket. You should see the{" "}
        <InlineCode>ONLINE</InlineCode> status badge turn green and telemetry charts populate.
      </DocParagraph>

      <DocHeading2 id="whats-next">What&apos;s Next?</DocHeading2>
      <DocList>
        <DocListItem>
          <a href="/docs/esp32-setup" className="text-[#f5c400] hover:text-white">
            ESP32 Setup Guide
          </a>{" "}
          — Full reference firmware with NTP, DHT11, and command ACK
        </DocListItem>
        <DocListItem>
          <a href="/docs/api-authentication" className="text-[#f5c400] hover:text-white">
            API Authentication
          </a>{" "}
          — Token lifecycle, refresh flow, and header format
        </DocListItem>
        <DocListItem>
          <a href="/docs/mqtt-topics" className="text-[#f5c400] hover:text-white">
            MQTT Topics Schema
          </a>{" "}
          — Full topic and payload specification
        </DocListItem>
      </DocList>

      <PrevNextNav
        prev={{ label: "Introduction", slug: "introduction" }}
        next={{ label: "Architecture Overview", slug: "architecture" }}
      />
    </>
  );
}
