import { DocHeading1, DocHeading2, DocParagraph, DocList, DocListItem, CodeBlock, Callout, InlineCode, PrevNextNav, Badge } from "../_components/DocComponents";
export function WebsocketOverviewDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge variant="ws">WebSocket</Badge></div>
    <DocHeading1>WebSocket Overview</DocHeading1>
    <DocParagraph>MechaLabs uses native WebSocket for real-time bidirectional communication. The server pushes telemetry, status changes, and command updates without polling.</DocParagraph>

    <DocHeading2 id="connection">Connection Handshake</DocHeading2>
    <CodeBlock language="javascript">{`
const ws = new WebSocket(
  \`ws://localhost:3001/ws?token=\${accessToken}\`
);`}</CodeBlock>
    <Callout type="info">Use the in-memory <InlineCode>accessToken</InlineCode>, not the refresh token. The token is validated on connection.</Callout>

    <DocHeading2 id="subscribe">Subscribe to a Device</DocHeading2>
    <CodeBlock language="json">{`
{ "type": "subscribe", "deviceId": "DEV-4A9AE932" }`}</CodeBlock>
    <Callout type="warning">
      <InlineCode>deviceId</InlineCode> must be the human-readable MQTT Device ID (e.g. <InlineCode>DEV-4A9AE932</InlineCode>), not the PostgreSQL UUID.
    </Callout>

    <DocHeading2 id="unsubscribe">Unsubscribe</DocHeading2>
    <CodeBlock language="json">{`{ "type": "unsubscribe" }`}</CodeBlock>

    <DocHeading2 id="ping">Keepalive Ping</DocHeading2>
    <CodeBlock language="json">{`{ "type": "ping" }`}</CodeBlock>

    <DocHeading2 id="resiliency">Resiliency Features</DocHeading2>
    <DocList>
      <DocListItem>Auto-reconnect with exponential backoff (1s, 2s, 4s, 8s... up to 30s)</DocListItem>
      <DocListItem>Subscription recovery — resubscribes to active channels after reconnect</DocListItem>
      <DocListItem>Heartbeat monitoring via Ping/Pong frames to detect zombie sockets</DocListItem>
    </DocList>
    <PrevNextNav prev={{ label: "Error Reference", slug: "api-errors" }} next={{ label: "Event Types", slug: "websocket-events" }} />
  </>);
}
