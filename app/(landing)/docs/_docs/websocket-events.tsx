import { DocHeading1, DocHeading2, DocParagraph, CodeBlock, PrevNextNav, Badge } from "../_components/DocComponents";
export function WebsocketEventsDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge variant="ws">WebSocket</Badge></div>
    <DocHeading1>WebSocket Event Types</DocHeading1>
    <DocParagraph>All server-to-client frames are JSON objects with a <code className="font-mono text-[#f5c400] bg-[#111] border border-[#2d2d2d] px-1.5 py-0.5 text-xs">type</code> discriminant.</DocParagraph>

    <DocHeading2 id="telemetry-updated">telemetry.updated</DocHeading2>
    <DocParagraph>Fired when an edge device publishes to its telemetry MQTT topic.</DocParagraph>
    <CodeBlock language="json">{`
{
  "type": "telemetry.updated",
  "deviceId": "DEV-4A9AE932",
  "data": {
    "timestamp": "2026-10-01T10:30:00Z",
    "data": {
      "temperature": 28.5,
      "humidity": 62,
      "relay_state": false
    }
  }
}`}</CodeBlock>

    <DocHeading2 id="device-status">device.status</DocHeading2>
    <DocParagraph>Fired when device MQTT presence changes or Last Will & Testament fires.</DocParagraph>
    <CodeBlock language="json">{`
{
  "type": "device.status",
  "deviceId": "DEV-4A9AE932",
  "data": {
    "status": "ONLINE",
    "lastSeenAt": "2026-10-01T10:30:05Z"
  }
}`}</CodeBlock>

    <DocHeading2 id="command-updated">command.updated</DocHeading2>
    <DocParagraph>Fired when a command transitions state (e.g. device sends ACK).</DocParagraph>
    <CodeBlock language="json">{`
{
  "type": "command.updated",
  "deviceId": "DEV-4A9AE932",
  "data": {
    "commandId": "cmd-uuid",
    "status": "SUCCESS",
    "datastream": "relay_switch",
    "value": true
  }
}`}</CodeBlock>
    <PrevNextNav prev={{ label: "WebSocket Overview", slug: "websocket-overview" }} next={{ label: "Client Integration", slug: "websocket-client" }} />
  </>);
}
