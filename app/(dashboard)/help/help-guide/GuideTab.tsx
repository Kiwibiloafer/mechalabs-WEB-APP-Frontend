"use client";

import { Tag, Tip } from "../shared/HelpUI";

const STEPS = [
  { n: "01", title: "Register Device", page: "Devices → + Register Device", body: "Click '+ Register Device', enter name and description. The system assigns a unique Device ID (e.g. DEV-4A9AE932) and generates a one-time Device Secret.", tip: "Save the secret immediately — it is hashed in the database and never shown in plain text again." },
  { n: "02", title: "Configure ESP32 Firmware", page: "Firmware code", body: "Set WIFI_SSID, WIFI_PASSWORD, and your backend IP/domain. Use your Device ID as both MQTT client ID and MQTT username. Use your Device Secret as the MQTT password.", tip: "If running locally, use your computer's LAN IP (e.g. 192.168.1.x), not localhost." },
  { n: "03", title: "Define Datastreams", page: "Devices → [device] → Datastreams", body: "Add a datastream for each value your device reads or writes. Ensure the stream Key exactly matches the JSON key your firmware sends (e.g. key 'temperature' for {\"temperature\": 25.4}).", tip: null },
  { n: "04", title: "Flash & Connect", page: "Arduino IDE / PlatformIO", body: "Upload your sketch to the ESP32. Open Serial Monitor at 115200 baud. The device connects to Wi-Fi, then MQTT broker, and publishes a state message: {\"status\": \"ONLINE\"}.", tip: null },
  { n: "05", title: "Monitor & Control", page: "Dashboard / Telemetry / Commands", body: "Once connected, telemetry data streams into InfluxDB and appears on charts within seconds. Send commands to writable datastreams via the Commands tab.", tip: null },
];

const CONCEPTS = [
  { icon: "⚡", title: "Device ID", body: "Unique string assigned at registration (e.g. DEV-4A9AE932). Used as MQTT Client ID, MQTT Username, and in all MQTT topic paths." },
  { icon: "🔒", title: "Device Secret", body: "Cryptographic secret generated once at device creation. Used as MQTT Password. If lost, regenerate it in Device Settings — the old secret is immediately invalidated." },
  { icon: "📡", title: "Datastreams", body: "Named, typed channels representing a sensor reading or actuator. Every telemetry payload maps JSON keys to registered datastreams." },
  { icon: "⇄", title: "Datastream Direction", body: "READ = sensor input sent by ESP32 to cloud. WRITE = command sent by cloud to ESP32. READ_WRITE = bidirectional." },
];

export function GuideTab() {
  return (
    <div className="space-y-8 max-w-4xl">
      {/* Platform Overview */}
      <div className="border-2 border-black p-5 bg-[#fffae8] shadow-[4px_4px_0px_#000]">
        <Tag label="Platform Architecture" />
        <h3 className="text-base font-bold text-black mt-1 mb-2">How MechaLabs Cloud Works</h3>
        <p className="text-xs text-[#4b4b4b] leading-relaxed">
          MechaLabs Cloud connects your ESP32 hardware to a real-time dashboard via MQTT. Telemetry data is stored in InfluxDB time-series database, commands are tracked through PostgreSQL with ACK confirmation, and the frontend updates instantly via WebSockets.
        </p>
      </div>

      {/* Core Concepts */}
      <div className="space-y-4">
        <Tag label="Core Concepts" />
        <div className="grid md:grid-cols-2 gap-4">
          {CONCEPTS.map((c) => (
            <div key={c.title} className="border-2 border-black p-4 bg-white shadow-[2px_2px_0px_#000]">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{c.icon}</span>
                <p className="font-bold text-sm text-black">{c.title}</p>
              </div>
              <p className="text-xs text-[#4b4b4b] leading-relaxed">{c.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Step by step */}
      <div className="space-y-4">
        <Tag label="5-Step Setup Guide" />
        <div className="space-y-4">
          {STEPS.map((s) => (
            <div key={s.n} className="border-2 border-black p-5 bg-white shadow-[4px_4px_0px_#000] flex gap-4">
              <span className="font-mono text-2xl font-bold text-[#f5c400] flex-shrink-0 leading-none mt-0.5">
                {s.n}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
                  <p className="font-bold text-black text-sm">{s.title}</p>
                  <code className="text-[10px] font-mono bg-[#f5f5f5] border border-[#e0e0e0] px-2 py-0.5 text-[#4b4b4b]">
                    {s.page}
                  </code>
                </div>
                <p className="text-xs text-[#4b4b4b] mt-1 leading-relaxed">{s.body}</p>
                {s.tip && (
                  <div className="mt-2">
                    <Tip>💡 {s.tip}</Tip>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Datastream table */}
      <div className="space-y-3">
        <Tag label="Datastream Fields" />
        <div className="overflow-x-auto border-2 border-black">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-black text-white">
                {["Field", "Required", "Description", "Example"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Key", "✅", "Must exactly match ESP32 JSON key", "temperature"],
                ["Display Name", "✅", "Human-readable label in charts/commands", "Room Temp"],
                ["Data Type", "✅", "DOUBLE, INTEGER, BOOLEAN, STRING", "DOUBLE"],
                ["Unit", "—", "Shown in chart axis & controls", "°C"],
                ["Direction", "✅", "READ = sensor input; WRITE = actuator output", "READ"],
              ].map(([f, r, d, e], i) => (
                <tr key={f} className={`border-t border-[#e5e5e5] ${i % 2 === 0 ? "bg-white" : "bg-[#fafafa]"}`}>
                  <td className="px-4 py-2.5 font-bold text-black">{f}</td>
                  <td className="px-4 py-2.5 text-center">{r}</td>
                  <td className="px-4 py-2.5 text-[#4b4b4b]">{d}</td>
                  <td className="px-4 py-2.5">
                    <code className="font-mono bg-[#f5f5f5] px-1">{e}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Tip>
          <strong>Secret lost?</strong> Go to Devices → your device → Device Credentials → Regenerate Secret. The old secret is immediately invalidated — reflash before reconnecting.
        </Tip>
      </div>
    </div>
  );
}

export default GuideTab;
