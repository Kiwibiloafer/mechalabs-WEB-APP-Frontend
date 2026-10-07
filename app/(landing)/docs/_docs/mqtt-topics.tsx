import { DocHeading1, DocHeading2, DocParagraph, DocList, DocListItem, CodeBlock, Callout, InlineCode, PrevNextNav, DocTable, Badge } from "../_components/DocComponents";

export function MqttTopicsDoc() {
  return (
    <>
      <div className="flex items-center gap-3 mb-8"><Badge>Hardware Integration</Badge></div>
      <DocHeading1>MQTT Topics Schema</DocHeading1>
      <DocParagraph>All MQTT topics follow the pattern: <InlineCode>mechalabs/v1/devices/{"{deviceId}"}/{"{messageType}"}</InlineCode></DocParagraph>

      <DocHeading2 id="telemetry">Telemetry (upstream)</DocHeading2>
      <DocTable
        headers={["Field", "Value"]}
        rows={[
          ["Topic", "mechalabs/v1/devices/{deviceId}/telemetry"],
          ["Direction", "ESP32 → Backend"],
          ["QoS", "0 (at most once)"],
          ["Recommended interval", "5–60 seconds"],
        ]}
      />
      <CodeBlock language="json" filename="Telemetry Payload">{`
{
  "timestamp": 1727220000,
  "data": {
    "temperature": 27.5,
    "humidity": 60.0,
    "relay_state": true
  }
}`}</CodeBlock>
      <Callout type="info">
        The backend accepts ISO 8601 strings or Unix epoch integers (seconds or milliseconds).
        If <InlineCode>timestamp</InlineCode> is invalid (pre-2020), server time is used automatically.
      </Callout>

      <DocHeading2 id="state">State (upstream)</DocHeading2>
      <CodeBlock language="json" filename="State Payload">{`
{
  "status": "ONLINE",
  "timestamp": 1727220000
}`}</CodeBlock>
      <DocList>
        <DocListItem><InlineCode>ONLINE</InlineCode> — Device is operational</DocListItem>
        <DocListItem><InlineCode>OFFLINE</InlineCode> — Device is not responding</DocListItem>
        <DocListItem><InlineCode>ERROR</InlineCode> — Device encountered an error</DocListItem>
      </DocList>

      <DocHeading2 id="command">Command (downstream)</DocHeading2>
      <CodeBlock language="json" filename="Command Payload">{`
{
  "commandId": "550e8400-e29b-41d4-a716-446655440000",
  "datastream": "relay_switch",
  "value": true,
  "timestamp": "2026-10-01T14:30:00.000Z"
}`}</CodeBlock>

      <DocHeading2 id="ack">Command ACK (upstream)</DocHeading2>
      <CodeBlock language="json" filename="ACK Payload">{`
{
  "commandId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "SUCCESS",
  "timestamp": 1727220002
}`}</CodeBlock>

      <DocHeading2 id="qos">QoS Settings</DocHeading2>
      <DocTable
        headers={["Topic", "QoS", "Rationale"]}
        rows={[
          ["telemetry", "0", "High frequency, occasional loss acceptable"],
          ["state", "1", "Important but not critical"],
          ["command", "1", "Must be delivered reliably"],
          ["command/ack", "1", "Must be delivered reliably"],
        ]}
      />

      <DocHeading2 id="security">MQTT Security</DocHeading2>
      <DocList>
        <DocListItem><strong className="text-white">Username:</strong> Device ID (e.g. <InlineCode>DEV-4A9AE932</InlineCode>)</DocListItem>
        <DocListItem><strong className="text-white">Password:</strong> Device secret generated during registration</DocListItem>
        <DocListItem>Devices can only publish/subscribe to their own topics</DocListItem>
      </DocList>

      <DocHeading2 id="testing">Testing with mosquitto_pub</DocHeading2>
      <CodeBlock language="bash">{`
# Subscribe to commands
mosquitto_sub -h localhost -u DEV-4A9AE932 -P sec_xxx \
  -t "mechalabs/v1/devices/DEV-4A9AE932/command"

# Publish telemetry
mosquitto_pub -h localhost -u DEV-4A9AE932 -P sec_xxx \
  -t "mechalabs/v1/devices/DEV-4A9AE932/telemetry" \
  -m '{"timestamp":1727220000,"data":{"temperature":25.5}}'`}</CodeBlock>

      <PrevNextNav prev={{ label: "Wiring Reference", slug: "wiring-reference" }} next={{ label: "PlatformIO Config", slug: "platformio" }} />
    </>
  );
}
