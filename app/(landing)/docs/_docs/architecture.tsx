import {
  DocHeading1, DocHeading2, DocHeading3, DocParagraph, DocList, DocListItem,
  CodeBlock, Callout, InlineCode, PrevNextNav, DocTable, Badge,
} from "../_components/DocComponents";

export function ArchitectureDoc() {
  return (
    <>
      <div className="flex items-center gap-3 mb-8">
        <Badge>Getting Started</Badge>
      </div>

      <DocHeading1>Architecture Overview</DocHeading1>
      <DocParagraph>
        MechaLabs Backend is a hybrid event-driven and RESTful IoT platform engineered with Node.js,
        Express, TypeScript, PostgreSQL (Prisma), InfluxDB 2.x, Mosquitto MQTT, and native WebSockets.
      </DocParagraph>

      <DocHeading2 id="high-level">High-Level System Diagram</DocHeading2>
      <CodeBlock language="mermaid">{`
graph TD
  Client[Web Frontend] -->|HTTPS REST + JWT| API[Express.js REST API]
  Client -->|WSS Real-time| WS[WebSocket Server]
  ESP32[ESP32 / Edge Hardware] -->|MQTT TCP 1883| MQTT[Mosquitto Broker]

  subgraph MechaLabs Backend
    API --> Auth[Auth & RBAC Middleware]
    API --> Devices[Device & Datastream Services]
    MQTT --> MQTTHooks[MQTT Auth & Message Handlers]
    MQTTHooks --> Telemetry[Telemetry Ingestion Pipeline]
    MQTTHooks --> Commands[Command & ACK Engine]
    Telemetry --> WS
    Commands --> WS
  end

  subgraph Persistence
    Auth --> PG[(PostgreSQL via Prisma)]
    Devices --> PG
    Commands --> PG
    Telemetry -->|Write Points| Influx[(InfluxDB 2.x)]
    API -->|Flux Queries| Influx
  end`}</CodeBlock>

      <DocHeading2 id="dual-database">Dual-Database Strategy</DocHeading2>
      <DocTable
        headers={["Engine", "Storage Type", "Responsibilities", "Performance"]}
        rows={[
          ["PostgreSQL", "Relational/ACID", "Users, RBAC, devices, datastreams, commands", "Strong consistency"],
          ["InfluxDB 2.x", "Time-Series/Columnar", "Sensor telemetry (temperature, vibration…)", "High write throughput"],
        ]}
      />

      <DocHeading2 id="mqtt-pipeline">MQTT Ingestion Pipeline</DocHeading2>
      <DocList>
        <DocListItem>
          ESP32 publishes JSON to <InlineCode>mechalabs/v1/devices/{"{deviceId}"}/telemetry</InlineCode>
        </DocListItem>
        <DocListItem>
          MQTT handler parses payload, validates device ownership, converts metrics to InfluxDB Points
        </DocListItem>
        <DocListItem>Points written asynchronously to InfluxDB bucket</DocListItem>
        <DocListItem>Event immediately broadcast to WebSocket clients watching that device channel</DocListItem>
      </DocList>

      <DocHeading2 id="command-state-machine">Actuator Command State Machine</DocHeading2>
      <CodeBlock>{`
Client dispatches command
        │
        ▼
   [ PENDING ] ─── Command record created in PostgreSQL
        │
        ▼
     [ SENT ] ──── Published to MQTT: mechalabs/v1/devices/{id}/command
        │
        ├─► Device executes → Publishes ACK to .../command/ack
        │        │
        │        ▼
        │   [ SUCCESS ] ── Status updated, ackedAt recorded
        │
        └─► Device unresponsive after timeout
                 │
                 ▼
            [ TIMEOUT ] ── Auto-transitioned`}</CodeBlock>

      <DocHeading2 id="security">Security Architecture</DocHeading2>
      <DocList>
        <DocListItem>
          <strong className="text-white">Password hashing</strong> — bcrypt with 12 salt rounds
        </DocListItem>
        <DocListItem>
          <strong className="text-white">Secret non-recovery</strong> — Plaintext device secrets displayed once, then discarded
        </DocListItem>
        <DocListItem>
          <strong className="text-white">JWT dual-token</strong> — Short-lived access token (15 min) + long-lived refresh (7 days)
        </DocListItem>
        <DocListItem>
          <strong className="text-white">RBAC middleware</strong> — <InlineCode>requireRole</InlineCode> and <InlineCode>requirePermission</InlineCode> guards per endpoint
        </DocListItem>
        <DocListItem>
          <strong className="text-white">Mosquitto auto-sync</strong> — Device credentials synced to broker via <InlineCode>SIGHUP</InlineCode> reload
        </DocListItem>
      </DocList>

      <DocHeading2 id="directory">Backend Directory Structure</DocHeading2>
      <CodeBlock filename="src/">{`
src/
├── config/           # Database, InfluxDB, MQTT, WebSocket setup
├── controllers/      # HTTP request/response handlers
├── middleware/        # JWT auth, error handler, rate limiter, validator
├── repositories/      # Prisma data access layer
├── services/          # Core business logic
├── validators/        # Zod schemas for payload validation
├── errors/            # AppError class hierarchy
└── utils/             # Password hashing, JWT, logger`}</CodeBlock>

      <PrevNextNav
        prev={{ label: "Quick Start", slug: "quickstart" }}
        next={{ label: "ESP32 Setup Guide", slug: "esp32-setup" }}
      />
    </>
  );
}
