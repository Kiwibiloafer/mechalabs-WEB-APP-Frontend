"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { Datastream } from "@/types/device.types";

export const PRESETS = [
  { label: "1H", hours: 1 },
  { label: "24H", hours: 24 },
  { label: "7D", hours: 168 },
  { label: "30D", hours: 720 },
];

interface TelemetryFiltersProps {
  datastreams: Datastream[];
  selectedDsKeys: string[];
  onSelectedDsKeysChange: (keys: string[]) => void;
  preset: number;
  onPresetChange: (hours: number) => void;
  isCustom: boolean;
  onIsCustomChange: (custom: boolean) => void;
  customFrom: string;
  onCustomFromChange: (val: string) => void;
  customTo: string;
  onCustomToChange: (val: string) => void;
  limit: number;
  onLimitChange: (limit: number) => void;
  chartType: "line" | "area";
  onChartTypeChange: (type: "line" | "area") => void;
  view: "chart" | "table";
  isFetching: boolean;
  onRefresh: () => void;
}

export function TelemetryFilters({
  datastreams,
  selectedDsKeys,
  onSelectedDsKeysChange,
  preset,
  onPresetChange,
  isCustom,
  onIsCustomChange,
  customFrom,
  onCustomFromChange,
  customTo,
  onCustomToChange,
  limit,
  onLimitChange,
  chartType,
  onChartTypeChange,
  view,
  isFetching,
  onRefresh,
}: TelemetryFiltersProps) {
  const [dsDropdownOpen, setDsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const dsNameMap = Object.fromEntries(datastreams.map((ds) => [ds.key, ds.name]));

  return (
    <Card shadow="sm" padding="md">
      <div className="flex flex-wrap gap-4 items-end">
        {/* Datastream multiselect */}
        <div className="flex flex-col gap-1.5 min-w-[220px] relative" ref={dropdownRef}>
          <label className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
            Datastream
          </label>
          <button
            id="telemetry-ds-select"
            type="button"
            onClick={() => setDsDropdownOpen((o) => !o)}
            className="px-3 py-2 text-sm font-medium bg-white text-black border-2 border-black focus:outline-none focus:ring-3 focus:ring-[#f5c400] text-left flex items-center justify-between gap-2"
          >
            <span className="truncate">
              {selectedDsKeys.length === 0
                ? "All configured"
                : selectedDsKeys.length === 1
                ? (dsNameMap[selectedDsKeys[0]] ?? selectedDsKeys[0])
                : `${selectedDsKeys.length} selected`}
            </span>
            <span className="text-[#6b6b6b] text-xs font-mono flex-shrink-0">
              {dsDropdownOpen ? "▲" : "▼"}
            </span>
          </button>

          {dsDropdownOpen && (
            <div className="absolute top-full left-0 z-50 bg-white border-2 border-black shadow-[4px_4px_0px_#000] min-w-[220px] mt-1">
              {/* Clear option */}
              <button
                type="button"
                onClick={() => {
                  onSelectedDsKeysChange([]);
                  setDsDropdownOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 text-xs font-bold uppercase tracking-widest border-b border-[#e5e5e5] transition-colors ${
                  selectedDsKeys.length === 0 ? "bg-[#f5c400] text-black" : "hover:bg-[#f5f5f5] text-[#6b6b6b]"
                }`}
              >
                All configured
              </button>
              {datastreams.map((ds) => {
                const checked = selectedDsKeys.includes(ds.key);
                return (
                  <label
                    key={ds.key}
                    className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors border-b border-[#e5e5e5] last:border-0 ${
                      checked ? "bg-[#fffae8]" : "hover:bg-[#f5f5f5]"
                    }`}
                  >
                    <span
                      className={`w-4 h-4 flex-shrink-0 border-2 flex items-center justify-center font-black text-[10px] transition-colors ${
                        checked ? "border-black bg-[#f5c400] text-black" : "border-black bg-white"
                      }`}
                    >
                      {checked ? "✓" : ""}
                    </span>
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() => {
                        onSelectedDsKeysChange(
                          checked
                            ? selectedDsKeys.filter((k) => k !== ds.key)
                            : [...selectedDsKeys, ds.key]
                        );
                      }}
                    />
                    <span className="flex-1 min-w-0">
                      <span className="text-xs font-bold text-black block">{ds.name}</span>
                      <code className="text-[10px] font-mono text-[#6b6b6b]">{ds.key}</code>
                    </span>
                  </label>
                );
              })}
              {datastreams.length === 0 && (
                <div className="px-4 py-3 text-xs text-[#6b6b6b] italic">No configured datastreams</div>
              )}
            </div>
          )}
        </div>

        {/* Time range presets */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
            Time Range
          </label>
          <div className="flex border-2 border-black overflow-hidden">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => {
                  onPresetChange(p.hours);
                  onIsCustomChange(false);
                }}
                className={`px-3 py-2 text-xs font-bold uppercase tracking-widest border-r border-[#ececec] transition-all
                  ${!isCustom && preset === p.hours ? "bg-[#f5c400] text-black border-r-black" : "bg-white text-[#6b6b6b] hover:bg-[#f9f9f9]"}`}
              >
                {p.label}
              </button>
            ))}
            <button
              onClick={() => onIsCustomChange(true)}
              className={`px-3 py-2 text-xs font-bold uppercase tracking-widest transition-all
                ${isCustom ? "bg-[#f5c400] text-black" : "bg-white text-[#6b6b6b] hover:bg-[#f9f9f9]"}`}
            >
              Custom
            </button>
          </div>
        </div>

        {/* Custom date range */}
        {isCustom && (
          <>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">From</label>
              <input
                type="datetime-local"
                value={customFrom}
                onChange={(e) => onCustomFromChange(e.target.value)}
                className="px-3 py-2 text-sm border-2 border-black focus:outline-none focus:ring-3 focus:ring-[#f5c400]"
                id="telemetry-from"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">To</label>
              <input
                type="datetime-local"
                value={customTo}
                onChange={(e) => onCustomToChange(e.target.value)}
                className="px-3 py-2 text-sm border-2 border-black focus:outline-none focus:ring-3 focus:ring-[#f5c400]"
                id="telemetry-to"
              />
            </div>
          </>
        )}

        {/* Limit */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">Limit</label>
          <select
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="px-3 py-2 text-sm font-medium bg-white text-black border-2 border-black focus:outline-none focus:ring-3 focus:ring-[#f5c400]"
            id="telemetry-limit"
          >
            {[50, 100, 200, 500, 1000].map((n) => (
              <option key={n} value={n}>{n} points</option>
            ))}
          </select>
        </div>

        {/* Chart type (chart view only) */}
        {view === "chart" && (
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">Chart</label>
            <div className="flex border-2 border-black overflow-hidden">
              {(["area", "line"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => onChartTypeChange(t)}
                  className={`px-3 py-2 text-xs font-bold uppercase tracking-widest transition-all
                    ${chartType === t ? "bg-[#0d0d0d] text-[#f5c400]" : "bg-white text-[#6b6b6b] hover:bg-[#f9f9f9]"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        <Button
          variant="secondary"
          size="md"
          onClick={onRefresh}
          loading={isFetching}
        >
          ↺ Refresh
        </Button>
      </div>
    </Card>
  );
}
