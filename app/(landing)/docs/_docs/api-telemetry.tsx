import { DocHeading1, DocHeading2, DocParagraph, CodeBlock, InlineCode, PrevNextNav, ApiEndpoint, Badge } from "../_components/DocComponents";
export function ApiTelemetryDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge>REST API Reference</Badge><Badge variant="get">REST</Badge></div>
    <DocHeading1>Telemetry API</DocHeading1>
    <DocParagraph>Query historical time-series data from InfluxDB for any device and datastream.</DocParagraph>
    <DocHeading2 id="query">Query Historical Telemetry</DocHeading2>
    <ApiEndpoint method="GET" path="/api/v1/devices/:id/telemetry" description="Returns time-series data points with optional filtering." />
    <DocParagraph>Query parameters:</DocParagraph>
    <CodeBlock language="http">{`
GET /api/v1/devices/ESP32-001/telemetry?datastream=temperature&limit=100
GET /api/v1/devices/ESP32-001/telemetry?from=2026-10-01T00:00:00Z&to=2026-10-02T00:00:00Z`}</CodeBlock>
    <CodeBlock language="json" filename="Response 200">{`
{
  "success": true,
  "data": {
    "deviceId": "ESP32-001",
    "count": 2,
    "points": [
      { "time": "2026-10-01T10:30:00Z", "datastream": "temperature", "value": 25.5 },
      { "time": "2026-10-01T10:29:55Z", "datastream": "temperature", "value": 25.3 }
    ]
  }
}`}</CodeBlock>
    <PrevNextNav prev={{ label: "Datastreams", slug: "api-datastreams" }} next={{ label: "Commands", slug: "api-commands" }} />
  </>);
}
