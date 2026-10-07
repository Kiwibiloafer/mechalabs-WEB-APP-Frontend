import type { Datastream } from "@/types/device.types";
import type { TelemetryPoint } from "@/types/telemetry.types";

interface TelemetryTableProps {
  points: TelemetryPoint[];
  datastreams: Datastream[];
  dsNameMap: Record<string, string>;
}

export function TelemetryTable({
  points,
  datastreams,
  dsNameMap,
}: TelemetryTableProps) {
  const dsUnitMap = Object.fromEntries(
    datastreams.map((ds) => [ds.key, ds.unit ?? "—"])
  );

  return (
    <div className="border-2 border-black bg-white shadow-[4px_4px_0px_#000] overflow-hidden">
      <div className="grid grid-cols-12 bg-[#0d0d0d] border-b-2 border-black">
        {["Time", "Datastream", "Value", "Unit"].map((h, i) => (
          <div
            key={h}
            className={`${i === 0 ? "col-span-4" : i === 1 ? "col-span-4" : i === 2 ? "col-span-3" : "col-span-1"} px-4 py-3`}
          >
            <span
              className={`text-[10px] font-bold uppercase tracking-widest ${i === 0 ? "text-[#f5c400]" : "text-[#909090]"}`}
            >
              {h}
            </span>
          </div>
        ))}
      </div>

      <div className="max-h-96 overflow-y-auto">
        {[...points].reverse().map((pt, idx) => {
          const dsName = dsNameMap[pt.datastream] ?? pt.datastream;
          const unit = dsUnitMap[pt.datastream] ?? "—";

          return (
            <div
              key={`${pt.time}-${pt.datastream}-${idx}`}
              className="grid grid-cols-12 border-b border-[#ececec] hover:bg-[#f9f9f9] transition-colors"
            >
              <div className="col-span-4 px-4 py-3">
                <span className="text-xs font-mono text-[#4a4a4a]">
                  {new Date(pt.time).toLocaleString()}
                </span>
              </div>
              <div className="col-span-4 px-4 py-3">
                <span className="text-xs font-bold text-black">{dsName}</span>
                {dsNameMap[pt.datastream] && (
                  <code className="text-[10px] font-mono text-[#6b6b6b] ml-2 bg-[#f5f5f5] px-1">
                    {pt.datastream}
                  </code>
                )}
              </div>
              <div className="col-span-3 px-4 py-3">
                <span className="text-xs font-mono font-bold text-[#0d0d0d] bg-[#f5c400] px-2 py-0.5">
                  {String(pt.value)}
                </span>
              </div>
              <div className="col-span-1 px-4 py-3">
                <span className="text-xs font-mono text-[#909090]">{unit}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="px-4 py-2 border-t-2 border-black bg-[#f9f9f9]">
        <span className="text-[10px] font-mono text-[#6b6b6b] uppercase tracking-widest">
          Showing {points.length} most recent records
        </span>
      </div>
    </div>
  );
}
