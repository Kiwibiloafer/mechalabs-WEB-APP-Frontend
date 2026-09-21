import type { Metadata } from "next";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-black">
            Account
          </span>
        </div>
        <h1 className="text-3xl font-bold text-black tracking-tight leading-none">
          Settings
        </h1>
        <p className="text-sm text-[#6b6b6b] mt-1">
          Profile and account preferences.
        </p>
      </div>
      <div className="border-2 border-dashed border-[#d9d9d9] py-20 flex items-center justify-center">
        <p className="text-xs text-[#909090] font-mono uppercase tracking-widest">
          Settings — Coming in Phase 9
        </p>
      </div>
    </div>
  );
}
