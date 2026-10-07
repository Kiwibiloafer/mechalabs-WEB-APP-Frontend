import type { Datastream } from "@/types/device.types";

interface DataTypeInputProps {
  datastream: Datastream;
  value: string;
  onChange: (v: string) => void;
}

export function DataTypeInput({
  datastream,
  value,
  onChange,
}: DataTypeInputProps) {
  const base =
    "w-full px-4 py-2.5 text-sm font-medium bg-white text-black border-2 border-black focus:outline-none focus:ring-3 focus:ring-[#f5c400]";

  const isNumeric = datastream.dataType === "INTEGER" || datastream.dataType === "DOUBLE";
  const hasMinMaxOrActuator =
    isNumeric &&
    (datastream.minValue != null ||
      datastream.maxValue != null ||
      datastream.category === "ACTUATOR");

  if (hasMinMaxOrActuator) {
    const min = datastream.minValue ?? 0;
    const max = datastream.maxValue ?? (datastream.category === "ACTUATOR" ? 180 : 100);
    const step = datastream.dataType === "INTEGER" ? 1 : 0.01;
    const numValue = value !== "" ? Number(value) : min;
    const mid =
      datastream.dataType === "INTEGER"
        ? Math.round((min + max) / 2)
        : Number(((min + max) / 2).toFixed(2));

    const presets = [min, mid, max];

    const handleNudge = (direction: -1 | 1) => {
      const current = value !== "" ? Number(value) : min;
      const next = direction === 1 ? Math.min(max, current + step) : Math.max(min, current - step);
      onChange(
        datastream.dataType === "INTEGER" ? String(next) : String(Number(next.toFixed(2)))
      );
    };

    return (
      <div className="space-y-3 bg-[#fdfdfd] p-3.5 border-2 border-black">
        {/* Click-to-type number input */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#6b6b6b]">
              Target Value
            </span>
            <span className="text-[10px] font-mono text-[#909090]">
              Click number to type directly
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step={step}
              min={min}
              max={max}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={`${min} – ${max}`}
              className="w-full px-4 py-2 text-xl font-bold font-mono bg-white text-black border-2 border-black focus:outline-none focus:ring-3 focus:ring-[#f5c400]"
            />
            {datastream.unit && (
              <span className="text-xs font-bold text-black border-2 border-black px-3.5 py-2.5 bg-[#f5c400] whitespace-nowrap shadow-[2px_2px_0px_#000]">
                {datastream.unit}
              </span>
            )}
          </div>
        </div>

        {/* Range slider */}
        <div className="space-y-1 pt-1">
          <div className="flex justify-between text-[10px] font-mono font-bold text-[#6b6b6b]">
            <span>
              MIN: {min}
              {datastream.unit ?? ""}
            </span>
            <span className="text-black font-bold uppercase tracking-wider">Slider</span>
            <span>
              MAX: {max}
              {datastream.unit ?? ""}
            </span>
          </div>
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={Number.isNaN(numValue) ? min : Math.min(Math.max(numValue, min), max)}
            onChange={(e) => onChange(e.target.value)}
            className="w-full h-3 bg-[#ececec] rounded-none border-2 border-black accent-[#f5c400] cursor-pointer"
          />
        </div>

        {/* Quick Presets & Nudge */}
        <div className="flex items-center gap-1.5 flex-wrap pt-1">
          <span className="text-[10px] font-bold uppercase text-[#6b6b6b] mr-1">Presets:</span>
          {presets.map((presetVal) => (
            <button
              key={presetVal}
              type="button"
              onClick={() => onChange(String(presetVal))}
              className="px-2.5 py-1 text-[10px] font-mono font-bold border border-black bg-white hover:bg-[#f5c400] transition-colors"
            >
              {presetVal}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleNudge(-1)}
              className="px-2.5 py-0.5 text-sm font-bold border border-black bg-white hover:bg-[#ececec]"
              title="Decrease"
            >
              -
            </button>
            <button
              type="button"
              onClick={() => handleNudge(1)}
              className="px-2.5 py-0.5 text-sm font-bold border border-black bg-white hover:bg-[#ececec]"
              title="Increase"
            >
              +
            </button>
          </div>
        </div>
      </div>
    );
  }

  switch (datastream.dataType) {
    case "BOOLEAN":
      return (
        <div className="flex border-2 border-black overflow-hidden">
          {["true", "false"].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onChange(v)}
              className={`flex-1 px-4 py-2.5 text-xs font-bold uppercase tracking-widest transition-all
                ${value === v ? "bg-[#f5c400] text-black" : "bg-white text-[#6b6b6b] hover:bg-[#f9f9f9]"}`}
            >
              {v === "true" ? "✓ TRUE" : "✗ FALSE"}
            </button>
          ))}
        </div>
      );

    case "INTEGER":
      return (
        <div className="flex gap-2 items-center">
          <input
            type="number"
            step="1"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Enter integer..."
            className={base}
          />
          {datastream.unit && (
            <span className="text-xs font-bold text-[#6b6b6b] border-2 border-black px-3 py-2.5 bg-[#f9f9f9] whitespace-nowrap">
              {datastream.unit}
            </span>
          )}
        </div>
      );

    case "DOUBLE":
      return (
        <div className="flex gap-2 items-center">
          <input
            type="number"
            step="0.01"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Enter decimal number..."
            className={base}
          />
          {datastream.unit && (
            <span className="text-xs font-bold text-[#6b6b6b] border-2 border-black px-3 py-2.5 bg-[#f9f9f9] whitespace-nowrap">
              {datastream.unit}
            </span>
          )}
        </div>
      );

    case "STRING":
    default:
      return (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter string value..."
          className={base}
        />
      );
  }
}
