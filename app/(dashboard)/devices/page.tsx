import type { Metadata } from "next";

export const metadata: Metadata = { title: "Devices" };

export default function DevicesPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-black">
            Fleet Management
          </span>
        </div>
        <h1 className="text-3xl font-bold text-black tracking-tight leading-none">
          Devices
        </h1>
        <p className="text-sm text-[#6b6b6b] mt-1">
          Manage your connected IoT devices.
        </p>
      </div>
      <div className="border-2 border-dashed border-[#d9d9d9] py-20 flex items-center justify-center">
        <p className="text-xs text-[#909090] font-mono uppercase tracking-widest">
          Device management — Coming in Phase 3
        </p>
      </div>
    </div>
  );
}
