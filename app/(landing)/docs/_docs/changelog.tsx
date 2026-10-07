import { DocHeading1, DocHeading2, DocHeading3, DocParagraph, DocList, DocListItem, PrevNextNav, Badge } from "../_components/DocComponents";
export function ChangelogDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge>Platform</Badge><Badge variant="get">v1.0</Badge></div>
    <DocHeading1>Changelog</DocHeading1>
    <DocHeading2 id="v1-0-0">v1.0.0 — Initial Release</DocHeading2>
    <p className="font-mono text-xs text-[#4a4a4a] mb-4">2026-10-01</p>
    <DocHeading3>Features</DocHeading3>
    <DocList>
      <DocListItem>Full REST API: Auth, Devices, Datastreams, Telemetry, Commands, Admin</DocListItem>
      <DocListItem>MQTT integration with automatic Mosquitto credential provisioning</DocListItem>
      <DocListItem>InfluxDB 2.x time-series telemetry ingestion pipeline</DocListItem>
      <DocListItem>Native WebSocket server with real-time event fan-out</DocListItem>
      <DocListItem>Role-Based Access Control with granular permissions</DocListItem>
      <DocListItem>JWT dual-token auth (in-memory access + localStorage refresh)</DocListItem>
      <DocListItem>ESP32 reference firmware with NTP, DHT11, relay, and ACK support</DocListItem>
      <DocListItem>Next.js 16 dashboard with telemetry charts and admin panel</DocListItem>
      <DocListItem>Terms of Service with checkbox enforcement on registration</DocListItem>
    </DocList>
    <PrevNextNav prev={{ label: "Rate Limiting", slug: "rate-limiting" }} />
  </>);
}
