import type { Metadata } from "next";

export const metadata: Metadata = { title: "Monitoring" };

export default function MonitoringPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-black">
            Real-Time
          </span>
        </div>
        <h1 className="text-3xl font-bold text-black tracking-tight leading-none">
          Monitoring
        </h1>
        <p className="text-sm text-[#6b6b6b] mt-1">
          Live telemetry across all devices via WebSocket.
        </p>
      </div>
      <div className="border-2 border-dashed border-[#d9d9d9] py-20 flex items-center justify-center">
        <p className="text-xs text-[#909090] font-mono uppercase tracking-widest">
          WebSocket monitoring — Coming in Phase 7
        </p>
      </div>
    </div>
  );
}
