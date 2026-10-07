import {
  DocHeading1, DocHeading2, DocHeading3, DocParagraph, DocList, DocListItem,
  CodeBlock, Callout, InlineCode, PrevNextNav, Badge,
} from "../_components/DocComponents";
import Link from "next/link";

export function IntroductionDoc() {
  return (
    <>
      <div className="flex items-center gap-3 mb-8">
        <Badge>Getting Started</Badge>
      </div>

      <DocHeading1>Welcome to MechaLabs</DocHeading1>

      <DocParagraph>
        MechaLabs Cloud is a production-grade industrial IoT platform that bridges your embedded
        hardware — ESP32 microcontrollers, BLE sensors, Arduino boards — to a real-time cloud
        dashboard. Built by engineers for engineers.
      </DocParagraph>

      <Callout type="tip">
        New here? Jump straight to the{" "}
        <Link href="/docs/quickstart" className="text-[#f5c400] underline underline-offset-2 hover:text-white">
          Quick Start →
        </Link>{" "}
        to get your first device connected in 5 minutes.
      </Callout>

      <DocHeading2 id="what-is-mechalabs">What is MechaLabs Cloud?</DocHeading2>

      <DocParagraph>
        MechaLabs Cloud is a complete IoT backend and frontend stack. It handles device credential
        provisioning, MQTT telemetry ingestion, real-time WebSocket broadcasts, REST API access,
        role-based access control, and time-series data storage — all in one self-hostable platform.
      </DocParagraph>

      <DocHeading2 id="platform-components">Platform Components</DocHeading2>

      <DocHeading3>MechaLabs Backend</DocHeading3>
      <DocParagraph>
        A Node.js + Express + TypeScript API server. It handles authentication, device registry,
        MQTT broker integration (Mosquitto), telemetry ingestion into InfluxDB, and WebSocket feeds.
      </DocParagraph>

      <DocHeading3>MechaLabs Cloud Dashboard</DocHeading3>
      <DocParagraph>
        A Next.js 16 frontend with real-time telemetry charts, device command controls, datastream
        configuration, and a full admin panel. Built with the Neo-Brutalism design system.
      </DocParagraph>

      <DocHeading3>MQTT Broker (Mosquitto)</DocHeading3>
      <DocParagraph>
        Credentials are automatically provisioned to Mosquitto when devices are created via API.
        Your ESP32 connects immediately — no manual broker configuration.
      </DocParagraph>

      <DocHeading3>InfluxDB 2.x</DocHeading3>
      <DocParagraph>
        All telemetry data points are written to InfluxDB for fast time-series aggregation. Query
        historical data with range filters, aggregate functions, and per-datastream isolation.
      </DocParagraph>

      <DocHeading2 id="key-capabilities">Key Capabilities</DocHeading2>

      <DocList>
        <DocListItem>
          <strong className="text-white">Real-time streaming</strong> — Sub-100ms WebSocket telemetry delivery from device to dashboard
        </DocListItem>
        <DocListItem>
          <strong className="text-white">Automatic credential provisioning</strong> — Register a device via API, connect immediately via MQTT
        </DocListItem>
        <DocListItem>
          <strong className="text-white">Custom datastreams</strong> — Define typed streams (INTEGER, DOUBLE, BOOLEAN, STRING) with units and direction
        </DocListItem>
        <DocListItem>
          <strong className="text-white">Command dispatch</strong> — Send actuator commands with tracked status: PENDING → SENT → SUCCESS/FAILED/TIMEOUT
        </DocListItem>
        <DocListItem>
          <strong className="text-white">RBAC</strong> — Granular permission system: DEVICE_READ, COMMAND_CREATE, USER_MANAGE, and more
        </DocListItem>
        <DocListItem>
          <strong className="text-white">Fleet management</strong> — Manage multiple devices under one account with device-level ownership
        </DocListItem>
      </DocList>

      <DocHeading2 id="tech-stack">Technology Stack</DocHeading2>

      <div className="border border-[#2d2d2d] divide-y divide-[#1a1a1a] mb-8">
        {[
          ["Backend Runtime", "Node.js 20+, TypeScript 5"],
          ["Backend Framework", "Express.js"],
          ["Primary Database", "PostgreSQL 14+ via Prisma ORM"],
          ["Time-Series DB", "InfluxDB 2.x"],
          ["MQTT Broker", "Mosquitto (auto-credential sync)"],
          ["WebSocket", "Native ws library"],
          ["Frontend", "Next.js 16, React 19, TypeScript"],
          ["Styling", "Tailwind CSS v4"],
          ["Auth", "JWT (access + refresh tokens), bcrypt"],
          ["Hardware", "ESP32, Arduino, BLE devices"],
        ].map(([name, value]) => (
          <div key={name} className="flex items-center px-4 py-3 gap-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a] w-40 shrink-0">
              {name}
            </span>
            <span className="font-mono text-sm text-[#b8b8b8]">{value}</span>
          </div>
        ))}
      </div>

      <DocHeading2 id="base-url">Base URL</DocHeading2>

      <CodeBlock language="http">{`http://localhost:3001/api/v1`}</CodeBlock>

      <Callout type="info">
        Replace <InlineCode>localhost:3001</InlineCode> with your deployed domain in production.
        All REST API endpoints are prefixed with <InlineCode>/api/v1</InlineCode>.
      </Callout>

      <PrevNextNav next={{ label: "Quick Start", slug: "quickstart" }} />
    </>
  );
}
