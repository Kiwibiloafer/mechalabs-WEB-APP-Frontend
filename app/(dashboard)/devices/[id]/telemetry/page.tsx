import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Telemetry" };

export default function TelemetryPlaceholderPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-2 text-xs text-[#6b6b6b] font-mono">
        <Link href="/devices" className="hover:text-black">Devices</Link>
        <span>/</span>
        <Link href={`/devices/${params.id}`} className="hover:text-black">{params.id}</Link>
        <span>/</span>
        <span className="text-black font-bold">Telemetry</span>
      </nav>

      <div className="flex border-b-2 border-black">
        {[
          { label: "Overview", href: `/devices/${params.id}` },
          { label: "Datastreams", href: `/devices/${params.id}/datastreams` },
          { label: "Telemetry", href: `/devices/${params.id}/telemetry` },
          { label: "Commands", href: `/devices/${params.id}/commands` },
        ].map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            className={`px-5 py-3 text-xs font-bold uppercase tracking-widest border-r-2 border-black transition-all
              ${tab.label === "Telemetry"
                ? "bg-[#f5c400] text-black"
                : "bg-white text-[#6b6b6b] hover:bg-[#f9f9f9] hover:text-black"
              }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div>
        <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-black">Phase 5</span>
        </div>
        <h1 className="text-3xl font-bold text-black tracking-tight">Telemetry</h1>
        <p className="text-sm text-[#6b6b6b] mt-1">Historical data analysis and visualization.</p>
      </div>

      <div className="border-2 border-dashed border-[#d9d9d9] py-24 flex items-center justify-center">
        <p className="text-xs text-[#909090] font-mono uppercase tracking-widest">
          Charts, time range selector, data table — Phase 5
        </p>
      </div>
    </div>
  );
}
