"use client";

import { Tag } from "../shared/HelpUI";

const TROUBLE = [
  {
    id: "ts-wifi",
    icon: "📡",
    title: "WiFi connection fails",
    checks: [
      "Double-check SSID and password (both are case-sensitive).",
      "ESP32 only supports 2.4 GHz Wi-Fi channels (802.11 b/g/n), not 5 GHz.",
      "Check Serial Monitor output at 115200 baud for WiFi.status() error codes.",
    ],
  },
  {
    id: "ts-mqtt",
    icon: "🔌",
    title: "MQTT connection refused (rc=5)",
    checks: [
      "rc=5 means bad credentials. Verify Device ID as username and Device Secret as password.",
      "rc=3 means broker unreachable. Verify MQTT host IP and port 1883.",
      "Device Secret must be the plaintext secret, not the hashed version stored in database.",
    ],
  },
  {
    id: "ts-tel",
    icon: "📊",
    title: "Telemetry data not appearing",
    checks: [
      'Topic must be exactly "mechalabs/v1/devices/{deviceId}/telemetry".',
      'Payload must have a top-level "data" object containing your sensor values.',
      'Datastream Key must match the JSON key inside "data" exactly.',
      "If charts are empty, check if you have configured datastreams for the device.",
    ],
  },
  {
    id: "ts-dn",
    icon: "🏷️",
    title: "Raw key names instead of display names",
    checks: [
      "Create a Datastream for each variable on the Datastreams page.",
      "Datastream Key must match the ESP32 JSON key exactly (case-sensitive).",
      "After adding datastreams, refresh the Telemetry page to apply labels.",
    ],
  },
  {
    id: "ts-ws",
    icon: "🟡",
    title: "Monitoring stuck on Connecting / no live data",
    checks: [
      "WebSocket status badge (top-right) must show green 'WS Live'.",
      "Click 'Watch' on a device card in monitoring to subscribe.",
      "Check if your browser allows WebSocket connections to the backend port.",
    ],
  },
  {
    id: "ts-cmd",
    icon: "⚡",
    title: "Commands not received by ESP32",
    checks: [
      "mqtt.subscribe() must be called inside connectMQTT(), not in setup().",
      "Call client.loop() on every iteration of loop() to process incoming packets.",
      "Check that the datastream key in command matches your handler string comparison.",
      "Always send an ACK back — backend marks commands as TIMEOUT after 30 seconds otherwise.",
    ],
  },
  {
    id: "ts-secret",
    icon: "🔑",
    title: "Lost device secret",
    checks: [
      "Go to Devices → your device → Device Credentials → Regenerate Secret.",
      "Old secret is immediately invalidated — update your ESP32 code and reflash.",
    ],
  },
];

export function TroubleshootingTab() {
  return (
    <div className="space-y-6 max-w-3xl">
      <Tag label="Common Issues & Solutions" />
      <div className="space-y-4">
        {TROUBLE.map((issue) => (
          <div
            key={issue.id}
            id={issue.id}
            className="border-2 border-black p-5 bg-white shadow-[4px_4px_0px_#000]"
          >
            <p className="font-bold text-black text-sm mb-3">
              <span className="mr-2">{issue.icon}</span>
              {issue.title}
            </p>
            <ul className="space-y-1.5">
              {issue.checks.map((c, i) => (
                <li key={i} className="flex gap-2 text-xs text-[#4b4b4b]">
                  <span className="text-[#f5c400] font-black flex-shrink-0">→</span>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-black mb-3">
          MQTT QoS Reference
        </p>
        <div className="overflow-x-auto border-2 border-black">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-black text-white">
                {["Message Type", "QoS", "Reason"].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Telemetry", "0", "High frequency sensor data; minor packet loss acceptable"],
                ["State", "1", "Critical connectivity state (ONLINE / OFFLINE)"],
                ["Command", "1", "Must be guaranteed delivered to actuator"],
                ["ACK", "1", "Backend tracks command execution state"],
              ].map(([t, q, r], i) => (
                <tr
                  key={t}
                  className={`border-t border-[#e5e5e5] ${i % 2 === 0 ? "bg-white" : "bg-[#fafafa]"}`}
                >
                  <td className="px-4 py-3 font-bold text-black text-xs">{t}</td>
                  <td className="px-4 py-3 font-mono text-xs">{q}</td>
                  <td className="px-4 py-3 text-xs text-[#6b6b6b]">{r}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default TroubleshootingTab;
