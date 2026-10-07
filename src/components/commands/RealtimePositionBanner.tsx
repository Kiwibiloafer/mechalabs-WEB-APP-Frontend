import type { Datastream } from "@/types/device.types";

interface RealtimePositionBannerProps {
  datastream: Datastream;
  position?: { value: string | number | boolean; time?: string };
  onSync: (val: string) => void;
}

export function RealtimePositionBanner({
  datastream,
  position,
  onSync,
}: RealtimePositionBannerProps) {
  const hasValue = position !== undefined;

  return (
    <div className="border-2 border-black bg-[#fffae8] p-4 shadow-[3px_3px_0px_#000]">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-black flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#2dc653] animate-ping" />
          Real-Time Position
        </span>
        {position?.time && (
          <span className="text-[10px] font-mono text-[#6b6b6b]">
            {new Date(position.time).toLocaleTimeString()}
          </span>
        )}
      </div>
      <div className="mt-2 flex items-baseline justify-between flex-wrap gap-2">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold font-mono text-black">
            {hasValue ? String(position.value) : "Waiting for signal..."}
          </span>
          {datastream.unit && hasValue && (
            <span className="text-sm font-bold font-mono text-[#6b6b6b]">
              {datastream.unit}
            </span>
          )}
        </div>
        {hasValue && (
          <button
            type="button"
            onClick={() => onSync(String(position.value))}
            className="text-[10px] font-bold uppercase tracking-wider text-black border border-black bg-white px-2.5 py-1 hover:bg-[#f5c400] transition-colors shadow-[1px_1px_0px_#000]"
          >
            Sync Slider ↵
          </button>
        )}
      </div>
    </div>
  );
}
