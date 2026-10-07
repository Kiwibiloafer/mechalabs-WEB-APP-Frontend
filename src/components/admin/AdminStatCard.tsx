import type { ReactNode } from "react";

interface AdminStatCardProps {
  label: string;
  value: number | string;
  sub?: string;
  accent?: boolean;
}

export function AdminStatCard({
  label,
  value,
  sub,
  accent,
}: AdminStatCardProps) {
  return (
    <div
      className={`border-2 border-black p-5 ${
        accent ? "bg-[#f5c400] shadow-[4px_4px_0px_#000]" : "bg-white shadow-[4px_4px_0px_#000]"
      }`}
    >
      <p className="text-[10px] font-bold uppercase tracking-widest text-black opacity-60">
        {label}
      </p>
      <p className="text-4xl font-black text-black mt-1 leading-none">{value}</p>
      {sub && (
        <p className="text-xs text-[#6b6b6b] mt-1 font-mono">{sub}</p>
      )}
    </div>
  );
}
