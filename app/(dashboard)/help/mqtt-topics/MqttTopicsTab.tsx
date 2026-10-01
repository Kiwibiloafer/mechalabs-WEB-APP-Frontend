"use client";

import { Tag, Code } from "../shared/HelpUI";

const TOPICS = [
  { topic: "mechalabs/v1/devices/{deviceId}/telemetry", dir: "ESP32 → Cloud", qos: "0", desc: "Periodic sensor readings. Key/value map in payload." },
  { topic: "mechalabs/v1/devices/{deviceId}/state", dir: "ESP32 → Cloud", qos: "1", desc: "Connection status: ONLINE or OFFLINE." },
  { topic: "mechalabs/v1/devices/{deviceId}/command", dir: "Cloud → ESP32", qos: "1", desc: "Instruction from cloud to device. Device must ACK." },
  { topic: "mechalabs/v1/devices/{deviceId}/command/ack", dir: "ESP32 → Cloud", qos: "1", desc: "Confirms command executed: SUCCESS or FAILED." },
];

const PAYLOADS = [
  {
    title: "1. Telemetry Payload",
    id: "pay-telemetry",
    code: `// Topic: mechalabs/v1/devices/{deviceId}/telemetry
{
  "timestamp": 1711234567,     // Unix seconds from NTP
  "data": {
    "temperature": 24.5,       // number
    "humidity": 60,            // integer
    "relay_state": false       // boolean
  }
}`,
  },
  {
    title: "2. State Payload",
    id: "pay-state",
    code: `// Topic: mechalabs/v1/devices/{deviceId}/state
{
  "status": "ONLINE",         // ONLINE | OFFLINE
  "timestamp": 1711234567
}`,
  },
  {
    title: "3. Command Payload",
    id: "pay-cmd",
    code: `// Topic: mechalabs/v1/devices/{deviceId}/command
{
  "commandId": "a1b2c3d4-...",
  "datastream": "relay_state", // datastream key
  "value": true,              // parsed typed value
  "timestamp": "2026-03-24T..."
}`,
  },
  {
    title: "4. Command ACK Payload",
    id: "pay-ack",
    code: `// Topic: mechalabs/v1/devices/{deviceId}/command/ack
{
  "commandId": "a1b2c3d4-...",
  "status": "SUCCESS",         // SUCCESS | FAILED
  "timestamp": 1711234567
}`,
  },
];

export function MqttTopicsTab() {
  return (
    <div className="space-y-6 max-w-4xl">
      <Tag label="Topic Reference" />
      <p className="text-sm text-[#4b4b4b]">
        Pattern:{" "}
        <code className="font-mono text-xs bg-[#f5f5f5] border border-[#d9d9d9] px-2 py-0.5">
          mechalabs/v1/devices/{"{deviceId}"}/{"{messageType}"}
        </code>
      </p>

      <div className="overflow-x-auto border-2 border-black">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-black text-white">
              {["Topic", "Direction", "QoS", "Description"].map((h) => (
                <th
                  key={h}
                  className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TOPICS.map((r, i) => (
              <tr
                key={r.topic}
                className={`border-t border-[#e5e5e5] ${i % 2 === 0 ? "bg-white" : "bg-[#fafafa]"}`}
              >
                <td className="px-4 py-3">
                  <code className="text-xs font-mono bg-[#f5f5f5] px-1.5 py-0.5 break-all">
                    {r.topic}
                  </code>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 border ${
                      r.dir.startsWith("ESP32")
                        ? "bg-[#e8f5e9] border-[#a5d6a7] text-[#2e7d32]"
                        : "bg-[#e3f2fd] border-[#90caf9] text-[#1565c0]"
                    }`}
                  >
                    {r.dir}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs font-bold">{r.qos}</td>
                <td className="px-4 py-3 text-xs text-[#4b4b4b]">{r.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {PAYLOADS.map((p) => (
          <div key={p.id} className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
              {p.title}
            </p>
            <Code code={p.code} lang="JSON" id={p.id} />
          </div>
        ))}
      </div>

      <div className="border-2 border-black p-4 bg-white shadow-[4px_4px_0px_#000]">
        <p className="text-xs font-bold uppercase tracking-widest text-black mb-2">
          MQTT Authentication
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#4b4b4b]">
          <div>
            <span className="font-bold text-black">Username:</span>{" "}
            <code className="font-mono bg-[#f5f5f5] px-1">Device ID</code> (e.g. DEV-4A9AE932)
          </div>
          <div>
            <span className="font-bold text-black">Password:</span>{" "}
            <code className="font-mono bg-[#f5f5f5] px-1">Device Secret</code> (e.g. sec_abc123…)
          </div>
        </div>
      </div>
    </div>
  );
}

export default MqttTopicsTab;
