import { DocHeading1, DocHeading2, DocParagraph, CodeBlock, Callout, InlineCode, PrevNextNav, ApiEndpoint, Badge } from "../_components/DocComponents";
export function ApiDevicesDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge>REST API Reference</Badge><Badge variant="get">REST</Badge></div>
    <DocHeading1>Devices API</DocHeading1>
    <DocParagraph>Manage IoT device registration, metadata, and MQTT credentials.</DocParagraph>

    <DocHeading2 id="list">List Devices</DocHeading2>
    <ApiEndpoint method="GET" path="/api/v1/devices" description="Returns all devices owned by the authenticated user." />
    <CodeBlock language="json" filename="Response 200">{`
{
  "success": true,
  "data": {
    "devices": [
      { "id": "uuid", "deviceId": "ESP32-001", "name": "Factory Node", "status": "ONLINE", "lastSeenAt": "..." }
    ],
    "total": 1
  }
}`}</CodeBlock>

    <DocHeading2 id="create">Create Device</DocHeading2>
    <ApiEndpoint method="POST" path="/api/v1/devices" description="Register a new device. Returns MQTT credentials once." />
    <CodeBlock language="json" filename="Request">{`
{
  "deviceId": "ESP32-FACTORY-001",
  "name": "Factory Temperature Node",
  "description": "DHT11 on assembly line A"
}`}</CodeBlock>
    <CodeBlock language="json" filename="Response 201">{`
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
    <Callout type="warning">The <InlineCode>deviceSecret</InlineCode> is shown once. Store it immediately. Use regenerate-secret to rotate.</Callout>

    <DocHeading2 id="get">Get Device</DocHeading2>
    <ApiEndpoint method="GET" path="/api/v1/devices/:id" description="Get a single device by UUID or deviceId string." />

    <DocHeading2 id="update">Update Device</DocHeading2>
    <ApiEndpoint method="PATCH" path="/api/v1/devices/:id" description="Update device name, description, or firmware version." />
    <CodeBlock language="json" filename="Request">{`{ "name": "Updated Name", "description": "Updated desc" }`}</CodeBlock>

    <DocHeading2 id="delete">Delete Device</DocHeading2>
    <ApiEndpoint method="DELETE" path="/api/v1/devices/:id" description="Permanently delete device and all associated data (cascade)." />

    <DocHeading2 id="regenerate">Regenerate Secret</DocHeading2>
    <ApiEndpoint method="POST" path="/api/v1/devices/:id/regenerate-secret" description="Rotate MQTT password. Requires your account password for verification." />
    <CodeBlock language="json" filename="Request">{`{ "accountPassword": "YourAccountPassword" }`}</CodeBlock>
    <CodeBlock language="json" filename="Response 200">{`
{
  "success": true,
  "data": { "deviceId": "ESP32-FACTORY-001", "deviceSecret": "sec_new_secret" }
}`}</CodeBlock>

    <PrevNextNav prev={{ label: "Authentication", slug: "api-authentication" }} next={{ label: "Datastreams", slug: "api-datastreams" }} />
  </>);
}
