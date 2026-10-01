"use client";

import { useState, useMemo, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { getTelemetryApi } from "@/api/telemetry.api";
import { getDatastreamsApi } from "@/api/datastreams.api";
import { getDeviceByIdApi } from "@/api/devices.api";
import { LoadingState, EmptyState, ErrorState } from "@/components/ui/States";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Datastream } from "@/types/device.types";
import type { TelemetryPoint } from "@/types/telemetry.types";
import { useDeviceWS } from "@/features/ws/WSProvider";

// ─── Time range presets ───────────────────────────────────────────────────────

const PRESETS = [
  { label: "1H", hours: 1 },
  { label: "24H", hours: 24 },
  { label: "7D", hours: 168 },
  { label: "30D", hours: 720 },
];

function getFromDate(hours: number): string {
  const d = new Date();
  d.setHours(d.getHours() - hours);
  return d.toISOString();
}

// ─── Chart colors (Neo-Brutalism palette) ─────────────────────────────────────

const CHART_COLORS = [
  "#f5c400", // Caution Yellow
  "#1d70b8", // Blue
  "#2dc653", // Green
  "#e63946", // Red
  "#f4501e", // Orange
  "#6b6b6b", // Gray
];

// ─── Custom Tooltip ───────────────────────────────────────────────────────────

function NbTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0d0d0d] border-2 border-black text-white px-4 py-3 shadow-[4px_4px_0px_#f5c400]">
      <p className="text-[10px] font-mono text-[#f5c400] mb-2 uppercase tracking-widest">
        {new Date(label).toLocaleString()}
      </p>
      {payload.map((entry: any, i: number) => (
        <p key={i} className="text-xs font-bold">
          <span style={{ color: entry.color }}>{entry.name}: </span>
          <span className="font-mono">{String(entry.value)}</span>
        </p>
      ))}
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function TelemetryPage() {
  const params = useParams<{ id: string }>();
  const deviceId = params.id;

  // Filters state
  const [selectedDsKeys, setSelectedDsKeys] = useState<string[]>([]);  // empty = all configured
  const [dsDropdownOpen, setDsDropdownOpen] = useState(false);
  const [preset, setPreset] = useState<number>(24); // hours
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [limit, setLimit] = useState(200);
  const [chartType, setChartType] = useState<"line" | "area">("area");
  const [view, setView] = useState<"chart" | "table">("chart");
  const queryClient = useQueryClient();

  // Compute from/to for query
  const { from, to } = useMemo(() => {
    if (isCustom) {
      return {
        from: customFrom || undefined,
        to: customTo || undefined,
      };
    }
    return { from: getFromDate(preset), to: undefined };
  }, [isCustom, customFrom, customTo, preset]);

  // ── Queries ───────────────────────────────────────────────────────────────
  const deviceQuery = useQuery({
    queryKey: ["device", deviceId],
    queryFn: () => getDeviceByIdApi(deviceId),
    select: (r) => r.data,
  });

  const dsQuery = useQuery({
    queryKey: ["datastreams", deviceId],
    queryFn: () => getDatastreamsApi(deviceId),
    select: (r) => (r.data ?? []).filter((ds: Datastream) => ds.direction !== "WRITE"),
  });

  const telemetryQuery = useQuery({
    // When multiple keys selected, fetch all (no datastream param) — filter client-side
    // When exactly one key selected, pass it to backend for efficient InfluxDB filtering
    queryKey: ["telemetry", deviceId, selectedDsKeys, from, to, limit],
    queryFn: () =>
      getTelemetryApi(deviceId, {
        datastream: selectedDsKeys.length === 1 ? selectedDsKeys[0] : undefined,
        from: from as string | undefined,
        to: to as string | undefined,
        limit,
      }),
    select: (r) => r.data?.points ?? [],
    enabled: true,
    // Polling fallback — refetch every 5 seconds
    refetchInterval: 5000,
  });

  // ── Real-time WebSocket updates ───────────────────────────────────────────
  const handleTelemetryUpdated = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["telemetry", deviceId] });
  }, [queryClient, deviceId]);

  useDeviceWS(deviceId, {
    "telemetry.updated": handleTelemetryUpdated,
  });

  const datastreams = dsQuery.data ?? [];
  const allPoints: TelemetryPoint[] = telemetryQuery.data ?? [];

  // Set of configured READ datastream keys (used for frontend double-check filtering)
  const configuredKeySet = useMemo(
    () => new Set(datastreams.map((ds) => ds.key)),
    [datastreams]
  );

  // Frontend double-check: hide points whose key has no configured datastream
  // Also apply multiselect filter
  const points = useMemo(() => {
    return allPoints.filter((p) => {
      // If no datastreams configured at all, show everything (graceful fallback)
      if (configuredKeySet.size === 0) return true;
      // Must be a configured key
      if (!configuredKeySet.has(p.datastream)) return false;
      // Apply multiselect filter (empty = show all configured)
      if (selectedDsKeys.length > 0) return selectedDsKeys.includes(p.datastream);
      return true;
    });
  }, [allPoints, configuredKeySet, selectedDsKeys]);

  // Lookup map: raw key → display name (falls back to raw key if no datastream configured)
  const dsNameMap = useMemo(
    () => Object.fromEntries(datastreams.map((ds) => [ds.key, ds.name])),
    [datastreams]
  );

  // Find selected datastream metadata for unit display (first selected key)
  const selectedDsMeta = datastreams.find((ds) => ds.key === selectedDsKeys[0]);

  // Group points by datastream for multi-line chart
  const chartData = useMemo(() => {
    if (!points.length) return [];
    // Build time-indexed map (keyed by raw datastream key for recharts dataKey lookup)
    const map = new Map<string, Record<string, number | string | boolean>>();
    points.forEach((p) => {
      const key = p.time;
      if (!map.has(key)) map.set(key, { time: key });
      map.get(key)![p.datastream] = p.value;
    });
    return Array.from(map.values()).sort(
      (a, b) => new Date(a.time as string).getTime() - new Date(b.time as string).getTime()
    );
  }, [points]);

  // All unique datastream keys in the (filtered) result
  const dsKeys = useMemo(
    () => [...new Set(points.map((p) => p.datastream))],
    [points]
  );

  const device = deviceQuery.data;

  // ── Sub-navigation ─────────────────────────────────────────────────────────
  const subNav = [
    { label: "Overview", href: `/devices/${deviceId}` },
    { label: "Datastreams", href: `/devices/${deviceId}/datastreams` },
    { label: "Telemetry", href: `/devices/${deviceId}/telemetry` },
    { label: "Commands", href: `/devices/${deviceId}/commands` },
  ];

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#6b6b6b] font-mono">
        <Link href="/devices" className="hover:text-black">Devices</Link>
        <span>/</span>
        <Link href={`/devices/${deviceId}`} className="hover:text-black">
          {device?.name ?? deviceId}
        </Link>
        <span>/</span>
        <span className="text-black font-bold">Telemetry</span>
      </nav>


      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-black tracking-tight leading-none">Telemetry</h1>
          <p className="text-sm text-[#6b6b6b] mt-1">
            {points.length > 0 ? `${points.length} data points` : "Historical sensor data"}
          </p>
        </div>

        {/* Chart/Table toggle */}
        <div className="flex border-2 border-black overflow-hidden">
          {(["chart", "table"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all
                ${view === v ? "bg-[#0d0d0d] text-[#f5c400]" : "bg-white text-black hover:bg-[#f9f9f9]"}`}
            >
              {v === "chart" ? "📈 Chart" : "📋 Table"}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-nav */}
      <div className="flex border-b-2 border-black">
        {subNav.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            className={`px-5 py-3 text-xs font-bold uppercase tracking-widest border-r-2 border-black transition-all
              ${tab.label === "Telemetry" ? "bg-[#f5c400] text-black" : "bg-white text-[#6b6b6b] hover:bg-[#f9f9f9] hover:text-black"}`}
          >
            {tab.label}
          </Link>
        ))}
      </div>


      {/* ── Filters ─────────────────────────────────────────────────────── */}
      <Card shadow="sm" padding="md">
        <div className="flex flex-wrap gap-4 items-end">
          {/* Datastream multiselect */}
          <div className="flex flex-col gap-1.5 min-w-[220px] relative">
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
              <span className="text-[#6b6b6b] text-xs font-mono flex-shrink-0">{dsDropdownOpen ? "▲" : "▼"}</span>
            </button>

            {dsDropdownOpen && (
              <div className="absolute top-full left-0 z-50 bg-white border-2 border-black shadow-[4px_4px_0px_#000] min-w-[220px] mt-1">
                {/* Clear option */}
                <button
                  type="button"
                  onClick={() => { setSelectedDsKeys([]); setDsDropdownOpen(false); }}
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
                          setSelectedDsKeys((prev) =>
                            prev.includes(ds.key)
                              ? prev.filter((k) => k !== ds.key)
                              : [...prev, ds.key]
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
                  onClick={() => { setPreset(p.hours); setIsCustom(false); }}
                  className={`px-3 py-2 text-xs font-bold uppercase tracking-widest border-r border-[#ececec] transition-all
                    ${!isCustom && preset === p.hours ? "bg-[#f5c400] text-black border-r-black" : "bg-white text-[#6b6b6b] hover:bg-[#f9f9f9]"}`}
                >
                  {p.label}
                </button>
              ))}
              <button
                onClick={() => setIsCustom(true)}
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
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="px-3 py-2 text-sm border-2 border-black focus:outline-none focus:ring-3 focus:ring-[#f5c400]"
                  id="telemetry-from"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">To</label>
                <input
                  type="datetime-local"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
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
              onChange={(e) => setLimit(Number(e.target.value))}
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
                    onClick={() => setChartType(t)}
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
            onClick={() => telemetryQuery.refetch()}
            loading={telemetryQuery.isFetching}
          >
            ↺ Refresh
          </Button>
        </div>
      </Card>

      {/* ── Chart / Table ────────────────────────────────────────────── */}
      {telemetryQuery.isLoading && <LoadingState message="Loading telemetry..." />}

      {telemetryQuery.isError && (
        <ErrorState
          title="Failed to load telemetry"
          message="Check that the backend is running and InfluxDB is connected."
          onRetry={() => telemetryQuery.refetch()}
        />
      )}

      {!telemetryQuery.isLoading && !telemetryQuery.isError && (
        <>
          {points.length === 0 ? (
            <EmptyState
              title="No telemetry data"
              description={
                selectedDsKeys.length > 0
                  ? `No data for selected datastream(s) in this time range`
                  : "No data available for the selected time range. Make sure your device is publishing telemetry and datastreams are configured."
              }
            />
          ) : view === "chart" ? (
            <Card shadow="md" padding="md">
              <Card.Header>
                <Card.Title>
                  {selectedDsMeta
                    ? `${selectedDsMeta.name} ${selectedDsMeta.unit ? `(${selectedDsMeta.unit})` : ""}`
                    : "All Datastreams"}
                </Card.Title>
                <span className="text-[10px] font-mono text-[#6b6b6b]">
                  {points.length} pts
                </span>
              </Card.Header>
              <Card.Body>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    {chartType === "area" ? (
                      <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ececec" />
                        <XAxis
                          dataKey="time"
                          tickFormatter={(v) => new Date(v).toLocaleTimeString()}
                          tick={{ fontSize: 10, fontFamily: "Space Mono, monospace", fill: "#6b6b6b" }}
                        />
                        <YAxis
                          tick={{ fontSize: 10, fontFamily: "Space Mono, monospace", fill: "#6b6b6b" }}
                          label={
                            selectedDsMeta?.unit
                              ? { value: selectedDsMeta.unit, angle: -90, position: "insideLeft", fill: "#6b6b6b", fontSize: 10 }
                              : undefined
                          }
                        />
                        <Tooltip content={<NbTooltip />} />
                        <Legend
                          wrapperStyle={{ fontSize: "10px", fontFamily: "Space Mono, monospace", textTransform: "uppercase" }}
                        />
                        {dsKeys.map((key, i) => (
                          <Area
                            key={key}
                            type="monotone"
                            dataKey={key}
                            name={dsNameMap[key] ?? key}
                            stroke={CHART_COLORS[i % CHART_COLORS.length]}
                            fill={`${CHART_COLORS[i % CHART_COLORS.length]}20`}
                            strokeWidth={2}
                            dot={false}
                          />
                        ))}
                      </AreaChart>
                    ) : (
                      <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ececec" />
                        <XAxis
                          dataKey="time"
                          tickFormatter={(v) => new Date(v).toLocaleTimeString()}
                          tick={{ fontSize: 10, fontFamily: "Space Mono, monospace", fill: "#6b6b6b" }}
                        />
                        <YAxis
                          tick={{ fontSize: 10, fontFamily: "Space Mono, monospace", fill: "#6b6b6b" }}
                        />
                        <Tooltip content={<NbTooltip />} />
                        <Legend
                          wrapperStyle={{ fontSize: "10px", fontFamily: "Space Mono, monospace", textTransform: "uppercase" }}
                        />
                        {dsKeys.map((key, i) => (
                          <Line
                            key={key}
                            type="monotone"
                            dataKey={key}
                            name={dsNameMap[key] ?? key}
                            stroke={CHART_COLORS[i % CHART_COLORS.length]}
                            strokeWidth={2}
                            dot={false}
                          />
                        ))}
                      </LineChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </Card.Body>
            </Card>
          ) : (
            /* ── Table view ────────────────────────────────────────── */
            <div className="border-2 border-black bg-white shadow-[4px_4px_0px_#000] overflow-hidden">
              <div className="grid grid-cols-12 bg-[#0d0d0d] border-b-2 border-black">
                {["Time", "Datastream", "Value", "Unit"].map((h, i) => (
                  <div key={h} className={`${i === 0 ? "col-span-4" : i === 1 ? "col-span-4" : i === 2 ? "col-span-3" : "col-span-1"} px-4 py-3`}>
                    <span className={`text-[10px] font-bold uppercase tracking-widest ${i === 0 ? "text-[#f5c400]" : "text-[#909090]"}`}>{h}</span>
                  </div>
                ))}
              </div>

              <div className="max-h-96 overflow-y-auto">
                {[...points].reverse().map((pt, idx) => {
                  const dsMeta = datastreams.find((d) => d.key === pt.datastream);
                  return (
                    <div
                      key={idx}
                      className="grid grid-cols-12 border-b border-[#ececec] hover:bg-[#f9f9f9] transition-colors"
                    >
                      <div className="col-span-4 px-4 py-3">
                        <span className="text-xs font-mono text-[#4a4a4a]">
                          {new Date(pt.time).toLocaleString()}
                        </span>
                      </div>
                      <div className="col-span-4 px-4 py-3">
                        <span className="text-xs font-bold text-black">
                          {dsMeta ? dsMeta.name : pt.datastream}
                        </span>
                        {dsMeta && (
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
                        <span className="text-xs font-mono text-[#909090]">{dsMeta?.unit ?? "—"}</span>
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
          )}
        </>
      )}
    </div>
  );
}
