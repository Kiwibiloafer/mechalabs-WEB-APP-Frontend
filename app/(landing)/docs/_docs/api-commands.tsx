import { DocHeading1, DocHeading2, DocParagraph, DocList, DocListItem, CodeBlock, InlineCode, PrevNextNav, ApiEndpoint, Badge } from "../_components/DocComponents";
export function ApiCommandsDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge>REST API Reference</Badge><Badge variant="post">REST</Badge></div>
    <DocHeading1>Commands API</DocHeading1>
    <DocParagraph>Dispatch actuator commands to devices. Commands are delivered via MQTT and tracked through a state machine.</DocParagraph>
    <DocParagraph>Status flow: <InlineCode>PENDING</InlineCode> → <InlineCode>SENT</InlineCode> → <InlineCode>SUCCESS</InlineCode> / <InlineCode>FAILED</InlineCode> / <InlineCode>TIMEOUT</InlineCode></DocParagraph>
    <DocHeading2 id="send">Send Command</DocHeading2>
    <ApiEndpoint method="POST" path="/api/v1/devices/:id/commands" description="Dispatch an actuator command to a device datastream." />
    <CodeBlock language="json" filename="Request">{`
{
  "datastreamKey": "relay_switch",
  "value": "true"
}`}</CodeBlock>
    <CodeBlock language="json" filename="Response 201">{`
{
  "success": true,
  "data": {
    "id": "cmd-uuid",
    "status": "SENT",
    "datastreamId": "ds-uuid",
    "value": "true",
    "createdAt": "2026-10-01T14:30:00Z"
  }
}`}</CodeBlock>
    <DocHeading2 id="list">List Commands</DocHeading2>
    <ApiEndpoint method="GET" path="/api/v1/devices/:id/commands" description="Get command dispatch history for a device." />
    <DocHeading2 id="get">Get Command Status</DocHeading2>
    <ApiEndpoint method="GET" path="/api/v1/devices/:id/commands/:commandId" />
    <PrevNextNav prev={{ label: "Telemetry", slug: "api-telemetry" }} next={{ label: "Admin API", slug: "api-admin" }} />
  </>);
}
