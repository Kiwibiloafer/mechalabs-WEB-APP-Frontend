"use client";

import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getDeviceByIdApi } from "@/api/devices.api";
import { getDatastreamsApi } from "@/api/datastreams.api";
import { getTelemetryApi } from "@/api/telemetry.api";
import { useDeviceWS } from "@/features/ws/WSProvider";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { RegenerateSecretPanel } from "@/components/devices/RegenerateSecretPanel";
import type { DeviceStatus } from "@/types/device.types";
import type { TelemetryPoint } from "@/types/telemetry.types";

type BadgeVariant = "online" | "offline" | "unknown";
const statusVariant: Record<DeviceStatus, BadgeVariant> = {
  ONLINE: "online",
  OFFLINE: "offline",
  UNKNOWN: "unknown",
};

const NAV_TABS = [
  { label: "Overview", href: "" },
  { label: "Datastreams", href: "/datastreams" },
  { label: "Telemetry", href: "/telemetry" },
  { label: "Commands", href: "/commands" },
];

export default function DeviceDetailPage() {
  const params = useParams<{ id: string }>();
  const deviceId = params.id;
  const queryClient = useQueryClient();

  const deviceQuery = useQuery({
    queryKey: ["device", deviceId],
    queryFn: () => getDeviceByIdApi(deviceId),
    select: (r) => r.data,
  });

  const dsQuery = useQuery({
    queryKey: ["datastreams", deviceId],
    queryFn: () => getDatastreamsApi(deviceId),
    select: (r) => r.data ?? [],
    enabled: Boolean(deviceQuery.data),
  });

  const datastreams = dsQuery.data ?? [];

  const telemetryQuery = useQuery({
    queryKey: ["telemetry-latest", deviceId],
    queryFn: () => getTelemetryApi(deviceId, { limit: 50 }),
    select: (r) => r.data?.points ?? [],
    enabled: Boolean(deviceQuery.data && datastreams.length > 0),
    refetchInterval: 10_000,
  });

  useDeviceWS(deviceQuery.data?.deviceId ?? "", {
    "telemetry.updated": () => {
      queryClient.invalidateQueries({ queryKey: ["telemetry-latest", deviceId] });
      queryClient.invalidateQueries({ queryKey: ["device", deviceId] });
    },
    "device.status": () => {
      queryClient.invalidateQueries({ queryKey: ["device", deviceId] });
    },
  });

  const latestByDatastream = useMemo(() => {
    const points: TelemetryPoint[] = telemetryQuery.data ?? [];
    const map = new Map<string, { value: number | boolean | string; time: string }>();
    for (const p of points) {
      if (!map.has(p.datastream)) {
        map.set(p.datastream, { value: p.value, time: p.time });
      }
    }
    return map;
  }, [telemetryQuery.data]);

  if (deviceQuery.isLoading) return <LoadingState message="Loading device..." fullScreen={false} />;
  if (deviceQuery.isError || !deviceQuery.data) {
    return (
      <ErrorState
        title="Device not found"
        message="This device may not exist or you don't have access."
        onRetry={() => deviceQuery.refetch()}
      />
    );
  }

  const device = deviceQuery.data;
  const writableStreams = datastreams.filter(
    (ds) => ds.direction === "WRITE" || ds.direction === "READ_WRITE"
  );

  return (
    <div className="space-y-6">
      {/* ── Breadcrumb ────────────────────────────────────────────────── */}
      <nav className="flex items-center gap-2 text-xs text-[#6b6b6b] font-mono">
        <Link href="/devices" className="hover:text-black transition-colors">
          Devices
        </Link>
        <span>/</span>
        <span className="text-black font-bold">{device.name}</span>
      </nav>

      {/* ── Header ────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Badge variant={statusVariant[device.status as DeviceStatus]} dot>
              {device.status}
            </Badge>
            <code className="text-xs font-mono text-[#6b6b6b] bg-[#f9f9f9] border border-[#d9d9d9] px-2 py-0.5">
              {device.deviceId}
            </code>
          </div>
          <h1 className="text-3xl font-bold text-black tracking-tight leading-none">
            {device.name}
          </h1>
          {device.description && (
            <p className="text-sm text-[#6b6b6b] mt-1">{device.description}</p>
          )}
        </div>
      </div>

      {/* ── Sub-navigation ────────────────────────────────────────────── */}
      <div className="flex border-b-2 border-black">
        {NAV_TABS.map((tab) => {
          const href = `/devices/${deviceId}${tab.href}`;
          const isActive = tab.href === ""; // overview is always active on this page
          return (
            <Link
              key={tab.label}
              href={href}
              className={`px-5 py-3 text-xs font-bold uppercase tracking-widest border-r-2 border-black transition-all
                ${isActive
                  ? "bg-[#f5c400] text-black"
                  : "bg-white text-[#6b6b6b] hover:bg-[#f9f9f9] hover:text-black"
                }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* ── Content grid ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Device Info */}
        <div className="lg:col-span-2 space-y-4">
          <Card shadow="md" padding="md">
            <Card.Header>
              <Card.Title>Device Information</Card.Title>
            </Card.Header>
            <Card.Body>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                {[
                  { label: "Device ID", value: device.deviceId, mono: true },
                  { label: "Status", value: device.status },
                  { label: "Firmware", value: device.firmwareVersion ?? "—", mono: true },
                  {
                    label: "Last Seen",
                    value: device.lastSeenAt
                      ? new Date(device.lastSeenAt).toLocaleString()
                      : "Never",
                  },
                  {
                    label: "Created",
                    value: new Date(device.createdAt).toLocaleDateString(),
                  },
                  { label: "Datastreams", value: String(datastreams.length) },
                ].map((item) => (
                  <div key={item.label}>
                    <dt className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
                      {item.label}
                    </dt>
                    <dd
                      className={`mt-0.5 text-sm font-bold text-black ${item.mono ? "font-mono" : ""}`}
                    >
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Card.Body>
          </Card>

          {/* Quick Telemetry */}
          <Card shadow="md" padding="md">
            <Card.Header>
              <Card.Title>Latest Telemetry</Card.Title>
              {datastreams.length > 0 && (
                <Link
                  href={`/devices/${deviceId}/telemetry`}
                  className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b] hover:text-black transition-colors"
                >
                  View All →
                </Link>
              )}
            </Card.Header>
            <Card.Body>
              {datastreams.length === 0 ? (
                <div className="py-8 px-4 text-center border-2 border-dashed border-black bg-[#fdfdfd]">
                  <div className="inline-flex items-center justify-center w-10 h-10 bg-[#f5c400] text-black font-bold text-lg border-2 border-black mb-3 shadow-[2px_2px_0px_#000]">
                    !
                  </div>
                  <p className="text-sm font-bold text-black uppercase tracking-wide">
                    Datastream belum dibuat
                  </p>
                  <p className="text-xs text-[#6b6b6b] mt-1 max-w-sm mx-auto">
                    Perangkat ini belum memiliki konfigurasi datastream. Buat datastream terlebih dahulu untuk membaca sensor atau mengontrol aktuator.
                  </p>
                  <div className="mt-4">
                    <Link
                      href={`/devices/${deviceId}/datastreams`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 border-2 border-black bg-[#f5c400] text-black text-xs font-bold uppercase tracking-widest hover:bg-black hover:text-white transition-all shadow-[2px_2px_0px_#000]"
                    >
                      + Buat Datastream Baru
                    </Link>
                  </div>
                </div>
              ) : telemetryQuery.isLoading ? (
                <LoadingState message="Memuat data telemetry..." fullScreen={false} />
              ) : latestByDatastream.size === 0 ? (
                <div className="py-6 text-center border-2 border-dashed border-[#d9d9d9]">
                  <p className="text-xs font-bold text-black uppercase tracking-wide">
                    Menunggu data telemetry
                  </p>
                  <p className="text-[11px] text-[#909090] mt-1">
                    Datastream telah dikonfigurasi ({datastreams.length} stream), menunggu pengiriman data pertama dari perangkat.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {datastreams.map((ds) => {
                    const point = latestByDatastream.get(ds.key);
                    return (
                      <div
                        key={ds.id}
                        className="border-2 border-black p-3 bg-white shadow-[2px_2px_0px_#000] flex flex-col justify-between"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold text-black">{ds.name}</p>
                            <p className="text-[10px] font-mono text-[#6b6b6b]">{ds.key}</p>
                          </div>
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 border border-black bg-[#f9f9f9]">
                            {ds.direction}
                          </span>
                        </div>
                        <div className="mt-3 flex items-baseline justify-between">
                          <span className="text-2xl font-bold font-mono text-black">
                            {point !== undefined ? String(point.value) : "—"}
                          </span>
                          {ds.unit && (
                            <span className="text-xs font-bold text-[#6b6b6b] font-mono">
                              {ds.unit}
                            </span>
                          )}
                        </div>
                        {point?.time && (
                          <p className="text-[9px] text-[#909090] mt-2 font-mono">
                            {new Date(point.time).toLocaleTimeString()}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </Card.Body>
          </Card>
        </div>

        {/* Side panel */}
        <div className="space-y-4">
          {/* Quick controls */}
          <Card shadow="md" padding="md">
            <Card.Header>
              <Card.Title>Quick Controls</Card.Title>
            </Card.Header>
            <Card.Body>
              {writableStreams.length === 0 ? (
                <p className="text-xs text-[#909090]">
                  No writable datastreams configured.
                </p>
              ) : (
                <div className="space-y-2">
                  {writableStreams.slice(0, 5).map((ds) => (
                    <div
                      key={ds.key}
                      className="flex items-center justify-between border border-[#ececec] px-3 py-2"
                    >
                      <div>
                        <p className="text-xs font-bold text-black">{ds.name}</p>
                        <p className="text-[10px] font-mono text-[#6b6b6b]">
                          {ds.key} · {ds.dataType}
                        </p>
                      </div>
                      <Link
                        href={`/devices/${deviceId}/commands`}
                        className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 border-2 border-black hover:bg-[#f5c400] transition-all"
                      >
                        Send
                      </Link>
                    </div>
                  ))}
                  {writableStreams.length > 5 && (
                    <Link
                      href={`/devices/${deviceId}/commands`}
                      className="block text-center text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b] hover:text-black pt-2"
                    >
                      +{writableStreams.length - 5} more →
                    </Link>
                  )}
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Credentials panel */}
          <RegenerateSecretPanel
            deviceId={device.id}
            deviceName={device.name}
          />

          {/* Navigation shortcuts */}
          <Card shadow="md" padding="md">
            <Card.Header>
              <Card.Title>Navigation</Card.Title>
            </Card.Header>
            <Card.Body>
              <div className="space-y-2">
                {[
                  { label: "Datastreams", href: `/devices/${deviceId}/datastreams`, count: datastreams.length },
                  { label: "Telemetry", href: `/devices/${deviceId}/telemetry`, count: null },
                  { label: "Commands", href: `/devices/${deviceId}/commands`, count: null },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="flex items-center justify-between px-3 py-2.5 border-2 border-black hover:bg-[#f5c400] hover:shadow-[2px_2px_0px_#000] transition-all group"
                  >
                    <span className="text-xs font-bold uppercase tracking-widest text-black">
                      {item.label}
                    </span>
                    <div className="flex items-center gap-2">
                      {item.count !== null && (
                        <span className="text-[10px] font-mono text-[#6b6b6b] group-hover:text-black">
                          {item.count}
                        </span>
                      )}
                      <span className="text-[#6b6b6b] group-hover:text-black">→</span>
                    </div>
                  </Link>
                ))}
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
}
