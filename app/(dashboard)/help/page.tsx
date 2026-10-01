"use client";

import { useState } from "react";
import { GuideTab } from "./help-guide";
import { MqttTopicsTab } from "./mqtt-topics";
import { CodeExampleTab } from "./code-example";
import { TroubleshootingTab } from "./trouble-shooting";

type TabId = "guide" | "mqtt" | "code" | "troubleshoot";

export default function HelpPage() {
  const [tab, setTab] = useState<TabId>("guide");

  const TABS: { id: TabId; label: string }[] = [
    { id: "guide", label: "🗺 Help-Guide" },
    { id: "mqtt", label: "MQTT Topics" },
    { id: "code", label: "Code Example" },
    { id: "troubleshoot", label: "Troubleshooting" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-black">
            Documentation
          </span>
        </div>
        <h1 className="text-3xl font-bold text-black tracking-tight leading-none">
          MechaLabs Help Center
        </h1>
        <p className="text-sm text-[#6b6b6b] mt-1">
          Platform guide, ESP32 integration, MQTT topics, and code examples.
        </p>
      </div>

      <div className="flex gap-0 border-b-2 border-black flex-wrap">
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`help-tab-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`px-5 py-2.5 text-xs font-bold uppercase tracking-widest border-2 border-b-0 transition-colors -mb-0.5 ${
              tab === t.id
                ? "bg-black text-white border-black"
                : "bg-white text-[#6b6b6b] border-[#d9d9d9] hover:border-black hover:text-black"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "guide" && <GuideTab />}
      {tab === "mqtt" && <MqttTopicsTab />}
      {tab === "code" && <CodeExampleTab />}
      {tab === "troubleshoot" && <TroubleshootingTab />}
    </div>
  );
}
