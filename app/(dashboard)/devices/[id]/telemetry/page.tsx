"use client";

import { useState, useMemo, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getTelemetryApi } from "@/api/telemetry.api";
import { getDatastreamsApi } from "@/api/datastreams.api";
import { getDeviceByIdApi } from "@/api/devices.api";
import { LoadingState, EmptyState, ErrorState } from "@/components/ui/States";
import type { Datastream } from "@/types/device.types";
import type { TelemetryPoint } from "@/types/telemetry.types";
import { useDeviceWS } from "@/features/ws/WSProvider";
import { TelemetryFilters, PRESETS } from "@/components/telemetry/TelemetryFilters";
import { TelemetryChart } from "@/components/telemetry/TelemetryChart";
import { TelemetryTable } from "@/components/telemetry/TelemetryTable";
import { DeviceBreadcrumb, DeviceSubNav } from "@/components/devices/DeviceSubNav";

function getFromDate(hours: number): string {
  const d = new Date();
  d.setHours(d.getHours() - hours);
  return d.toISOString();
}

export default function TelemetryPage() {
  const params = useParams<{ id: string }>();
  const deviceId = params.id;
  const queryClient = useQueryClient();

  // Filters state
  const [selectedDsKeys, setSelectedDsKeys] = useState<string[]>([]); // empty = all configured
  const [preset, setPreset] = useState<number>(24); // hours
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [limit, setLimit] = useState(200);
  const [chartType, setChartType] = useState<"line" | "area">("area");
  const [view, setView] = useState<"chart" | "table">("chart");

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
    queryKey: ["telemetry", deviceId, selectedDsKeys, from, to, limit],
    queryFn: () =>
      getTelemetryApi(deviceId, {
        datastream: selectedDsKeys.length === 1 ? selectedDsKeys[0] : undefined,
        from: from as string | undefined,
        to: to as string | undefined,
        limit,
      }),
    select: (r) => r.data?.points ?? [],
    refetchInterval: 5000,
  });

  // ── Real-time WebSocket updates (fixes B3: uses device.deviceId for MQTT match) ──
  const handleTelemetryUpdated = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["telemetry", deviceId] });
  }, [queryClient, deviceId]);

  useDeviceWS(deviceQuery.data?.deviceId, {
    "telemetry.updated": handleTelemetryUpdated,
  });

  const datastreams = dsQuery.data ?? [];
  const allPoints: TelemetryPoint[] = telemetryQuery.data ?? [];

  // Set of configured READ datastream keys (used for frontend validation filtering)
  const configuredKeySet = useMemo(
    () => new Set(datastreams.map((ds) => ds.key)),
    [datastreams]
  );

  // Filter points matching configured keys & multiselect filter
  const points = useMemo(() => {
    return allPoints.filter((p) => {
      if (configuredKeySet.size === 0) return true;
      if (!configuredKeySet.has(p.datastream)) return false;
      if (selectedDsKeys.length > 0) return selectedDsKeys.includes(p.datastream);
      return true;
    });
  }, [allPoints, configuredKeySet, selectedDsKeys]);

  // Lookup map: raw key → display name
  const dsNameMap = useMemo(
    () => Object.fromEntries(datastreams.map((ds) => [ds.key, ds.name])),
    [datastreams]
  );

  const selectedDsMeta = datastreams.find((ds) => ds.key === selectedDsKeys[0]);

  // Group points by datastream for multi-line chart
  const chartData = useMemo(() => {
    if (!points.length) return [];
    const map = new Map<string, Record<string, unknown>>();
    points.forEach((p) => {
      const key = p.time;
      if (!map.has(key)) map.set(key, { time: key });
      map.get(key)![p.datastream] = p.value;
    });
    return Array.from(map.values()).sort(
      (a, b) => new Date(a.time as string).getTime() - new Date(b.time as string).getTime()
    );
  }, [points]);

  const dsKeys = useMemo(
    () => [...new Set(points.map((p) => p.datastream))],
    [points]
  );

  const device = deviceQuery.data;

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <DeviceBreadcrumb
        deviceId={deviceId}
        deviceName={device?.name}
        currentPage="Telemetry"
      />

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
      <DeviceSubNav deviceId={deviceId} activeTab="Telemetry" />

      {/* ── Filters ─────────────────────────────────────────────────────── */}
      <TelemetryFilters
        datastreams={datastreams}
        selectedDsKeys={selectedDsKeys}
        onSelectedDsKeysChange={setSelectedDsKeys}
        preset={preset}
        onPresetChange={setPreset}
        isCustom={isCustom}
        onIsCustomChange={setIsCustom}
        customFrom={customFrom}
        onCustomFromChange={setCustomFrom}
        customTo={customTo}
        onCustomToChange={setCustomTo}
        limit={limit}
        onLimitChange={setLimit}
        chartType={chartType}
        onChartTypeChange={setChartType}
        view={view}
        isFetching={telemetryQuery.isFetching}
        onRefresh={() => telemetryQuery.refetch()}
      />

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
                  ? "No data for selected datastream(s) in this time range"
                  : "No data available for the selected time range. Make sure your device is publishing telemetry and datastreams are configured."
              }
            />
          ) : view === "chart" ? (
            <TelemetryChart
              chartType={chartType}
              chartData={chartData}
              dsKeys={dsKeys}
              dsNameMap={dsNameMap}
              selectedDsMeta={selectedDsMeta}
              totalPoints={points.length}
            />
          ) : (
            <TelemetryTable
              points={points}
              datastreams={datastreams}
              dsNameMap={dsNameMap}
            />
          )}
        </>
      )}
    </div>
  );
}
