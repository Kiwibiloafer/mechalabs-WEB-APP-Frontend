"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getDeviceByIdApi } from "@/api/devices.api";
import { getDatastreamsApi } from "@/api/datastreams.api";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { RegenerateSecretPanel } from "@/components/devices/RegenerateSecretPanel";
import type { DeviceStatus } from "@/types/device.types";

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
  const datastreams = dsQuery.data ?? [];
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

          {/* Quick Telemetry placeholder */}
          <Card shadow="md" padding="md">
            <Card.Header>
              <Card.Title>Latest Telemetry</Card.Title>
              <Link
                href={`/devices/${deviceId}/telemetry`}
                className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b] hover:text-black transition-colors"
              >
                View All →
              </Link>
            </Card.Header>
            <Card.Body>
              <div className="py-6 text-center border-2 border-dashed border-[#d9d9d9]">
                <p className="text-xs text-[#909090] font-mono uppercase tracking-widest">
                  Live telemetry — Phase 5
                </p>
              </div>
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
