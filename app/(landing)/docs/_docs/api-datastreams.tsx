import { DocHeading1, DocHeading2, DocParagraph, CodeBlock, InlineCode, PrevNextNav, ApiEndpoint, DocTable, Badge } from "../_components/DocComponents";
export function ApiDatastreamsDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge>REST API Reference</Badge><Badge variant="post">REST</Badge></div>
    <DocHeading1>Datastreams API</DocHeading1>
    <DocParagraph>Define typed data channels for each device. Keys must match firmware JSON payload keys.</DocParagraph>
    <DocTable
      headers={["Field", "Type", "Values"]}
      rows={[
        ["dataType", "enum", "INTEGER, DOUBLE, BOOLEAN, STRING"],
        ["category", "enum", "SENSOR, ACTUATOR, STATUS, CUSTOM"],
        ["direction", "enum", "READ (device→cloud), WRITE (cloud→device), READ_WRITE"],
      ]}
    />
    <DocHeading2 id="list">List Datastreams</DocHeading2>
    <ApiEndpoint method="GET" path="/api/v1/devices/:id/datastreams" description="Get all datastreams for a device." />
    <DocHeading2 id="create">Create Datastream</DocHeading2>
    <ApiEndpoint method="POST" path="/api/v1/devices/:id/datastreams" description="Define a new datastream." />
    <CodeBlock language="json" filename="Request">{`
{
  "key": "temperature",
  "name": "Temperature",
  "dataType": "DOUBLE",
  "unit": "°C",
  "category": "SENSOR",
  "direction": "READ",
  "minValue": -40,
  "maxValue": 125
}`}</CodeBlock>
    <DocHeading2 id="update">Update Datastream</DocHeading2>
    <ApiEndpoint method="PATCH" path="/api/v1/devices/:id/datastreams/:key" />
    <DocHeading2 id="delete">Delete Datastream</DocHeading2>
    <ApiEndpoint method="DELETE" path="/api/v1/devices/:id/datastreams/:key" />
    <PrevNextNav prev={{ label: "Devices", slug: "api-devices" }} next={{ label: "Telemetry", slug: "api-telemetry" }} />
  </>);
}
