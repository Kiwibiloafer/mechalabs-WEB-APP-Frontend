"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getDevicesApi } from "@/api/devices.api";
import { useWS } from "@/features/ws/WSProvider";
import { Badge, DeviceStatusBadge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { LoadingState, EmptyState } from "@/components/ui/States";
import type { Device, DeviceStatus } from "@/types/device.types";
import type { WSEvent } from "@/utils/ws";

// ─── Types ────────────────────────────────────────────────────────────────────

interface LiveTelemetryPoint {
  key: string;
  value: string | number | boolean;
  ts: Date;
  deviceId: string;
  deviceName: string;
}

// ─── WS Status Indicator ─────────────────────────────────────────────────────

function WSStatusBadge({ status }: { status: string }) {
  const map: Record<string, { color: string; label: string; pulse: boolean }> = {
    connected: { color: "bg-[#2dc653]", label: "Live", pulse: true },
    connecting: { color: "bg-[#f5c400]", label: "Connecting...", pulse: true },
    error: { color: "bg-[#e63946]", label: "Disconnected", pulse: false },
    disconnected: { color: "bg-[#909090]", label: "Offline", pulse: false },
  };
  const { color, label, pulse } = map[status] ?? map.disconnected;

  return (
    <div className="flex items-center gap-2">
      <span className={`relative flex h-2.5 w-2.5`}>
        {pulse && (
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${color} opacity-75`} />
        )}
        <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${color}`} />
      </span>
      <span className="text-xs font-bold uppercase tracking-widest text-black">{label}</span>
    </div>
  );
}

// ─── Live Feed Card ───────────────────────────────────────────────────────────

function LiveFeedCard({
  points,
  onClear,
}: {
  points: LiveTelemetryPoint[];
  onClear: () => void;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [points.length]);

  return (
    <Card shadow="md" padding="none">
      <div className="flex items-center justify-between px-5 py-3 border-b-2 border-black">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-bold uppercase tracking-widest text-black">
            Live Feed
          </h2>
          {points.length > 0 && (
            <span className="text-[10px] font-mono text-[#6b6b6b]">
              {points.length} events
            </span>
          )}
        </div>
        <Button variant="ghost" size="sm" onClick={onClear}>
          Clear
        </Button>
      </div>

      <div className="h-80 overflow-y-auto font-mono text-xs bg-[#0d0d0d] p-4">
        {points.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-[#4a4a4a] uppercase tracking-widest text-[10px]">
              Waiting for data...
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {points.map((p, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="text-[#4a4a4a] flex-shrink-0">
                  {p.ts.toLocaleTimeString()}
                </span>
                <span className="text-[#6b6b6b] flex-shrink-0">
                  [{p.deviceName}]
                </span>
                <span className="text-[#f5c400]">{p.key}</span>
                <span className="text-white">=</span>
                <span className="text-[#2dc653] font-bold">{String(p.value)}</span>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
    </Card>
  );
}

// ─── Device Subscription Card ─────────────────────────────────────────────────

function DeviceMonitorCard({
  device,
  isSubscribed,
  liveStatus,
  lastTelemetry,
  onSubscribe,
  onUnsubscribe,
}: {
  device: Device;
  isSubscribed: boolean;
  liveStatus: DeviceStatus;
  lastTelemetry: Record<string, string | number | boolean>;
  onSubscribe: () => void;
  onUnsubscribe: () => void;
}) {
  const telemetryKeys = Object.keys(lastTelemetry);

  return (
    <div
      className={`border-2 p-4 transition-all ${isSubscribed
          ? "border-[#f5c400] shadow-[4px_4px_0px_#f5c400]"
          : "border-black shadow-[2px_2px_0px_#000] hover:shadow-[4px_4px_0px_#000]"
        }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <DeviceStatusBadge status={liveStatus} />
            <code className="text-[10px] font-mono text-[#6b6b6b] bg-[#f9f9f9] border border-[#d9d9d9] px-1.5 py-0.5">
              {device.deviceId}
            </code>
          </div>
          <p className="text-sm font-bold text-black mt-1 truncate">{device.name}</p>
          {device.description && (
            <p className="text-[10px] text-[#6b6b6b] mt-0.5 truncate">{device.description}</p>
          )}
        </div>

        <Button
          variant={isSubscribed ? "secondary" : "primary"}
          size="sm"
          onClick={isSubscribed ? onUnsubscribe : onSubscribe}
        >
          {isSubscribed ? "Unwatch" : "Watch"}
        </Button>
      </div>

      {/* Live telemetry preview */}
      {isSubscribed && (
        <div className="mt-3 border-t border-[#ececec] pt-3">
          {telemetryKeys.length === 0 ? (
            <p className="text-[10px] font-mono text-[#909090] uppercase tracking-widest">
              Waiting for data...
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {telemetryKeys.slice(0, 6).map((k) => (
                <div key={k} className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-[#6b6b6b]">{k}</span>
                  <span className="text-[10px] font-mono font-bold text-black bg-[#f5c400] px-1">
                    {String(lastTelemetry[k])}
                  </span>
                </div>
              ))}
              {telemetryKeys.length > 6 && (
                <span className="text-[9px] text-[#909090] col-span-2">
                  +{telemetryKeys.length - 6} more streams
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const MAX_FEED_ITEMS = 200;

export default function MonitoringPage() {
  const { status, subscribe, unsubscribe, on, off } = useWS();

  const [subscribedIds, setSubscribedIds] = useState<Set<string>>(new Set());
  const [liveFeed, setLiveFeed] = useState<LiveTelemetryPoint[]>([]);
  const [deviceStatuses, setDeviceStatuses] = useState<Record<string, DeviceStatus>>({});
  const [lastTelemetry, setLastTelemetry] = useState<
    Record<string, Record<string, string | number | boolean>>
  >({});

  // ── Fetch device list ────────────────────────────────────────────────────
  const devicesQuery = useQuery({
    queryKey: ["devices", "monitoring"],
    queryFn: () => getDevicesApi({ skip: 0, take: 50 }),
    select: (r) => r.data?.devices ?? [],
  });

  const devices = devicesQuery.data ?? [];

  // Build device name map for live feed labels
  // Keyed by device.deviceId (human-readable MQTT ID) — matches WS broadcast key
  const deviceNameMap = useMemo(
    () => Object.fromEntries(devices.map((d) => [d.deviceId, d.name])),
    [devices]
  );
  const deviceNameMapRef = useRef(deviceNameMap);
  useEffect(() => {
    deviceNameMapRef.current = deviceNameMap;
  }, [deviceNameMap]);

  // Keep ref of subscribedIds for cleanup on unmount
  const subscribedIdsRef = useRef(subscribedIds);
  useEffect(() => {
    subscribedIdsRef.current = subscribedIds;
  }, [subscribedIds]);

  useEffect(() => {
    return () => {
      subscribedIdsRef.current.forEach((id) => unsubscribe(id));
    };
  }, [unsubscribe]);

  // ── WS handlers ──────────────────────────────────────────────────────────
  const handleTelemetry = useCallback(
    (event: WSEvent) => {
      // Backend sends: { timestamp: string; data: { [key]: value } }
      // One telemetry payload may contain multiple datastream key-value pairs
      const payload = event.data as {
        timestamp: string;
        data: Record<string, string | number | boolean>;
      };
      const dataEntries = Object.entries(payload?.data ?? {});
      if (dataEntries.length === 0) return;

      const deviceName =
        deviceNameMapRef.current[event.deviceId] ?? event.deviceId.slice(0, 8);
      const ts = new Date();

      setLiveFeed((prev) => {
        const newPoints: LiveTelemetryPoint[] = dataEntries.map(([key, value]) => ({
          key,
          value,
          ts,
          deviceId: event.deviceId,
          deviceName,
        }));
        return [
          ...prev.slice(-(MAX_FEED_ITEMS - newPoints.length)),
          ...newPoints,
        ];
      });

      setLastTelemetry((prev) => ({
        ...prev,
        [event.deviceId]: {
          ...(prev[event.deviceId] ?? {}),
          ...payload.data,
        },
      }));
    },
    []
  );

  const handleDeviceStatus = useCallback((event: WSEvent) => {
    const data = event.data as { status: DeviceStatus };
    setDeviceStatuses((prev) => ({ ...prev, [event.deviceId]: data.status }));
  }, []);

  const handleCommandUpdate = useCallback((event: WSEvent) => {
    const data = event.data as { status: string };
    setLiveFeed((prev) => [
      ...prev.slice(-(MAX_FEED_ITEMS - 1)),
      {
        key: `cmd.status`,
        value: data.status,
        ts: new Date(),
        deviceId: event.deviceId,
        deviceName: deviceNameMapRef.current[event.deviceId] ?? event.deviceId.slice(0, 8),
      },
    ]);
  }, []);

  // Register WS handlers
  useEffect(() => {
    on("telemetry.updated", handleTelemetry);
    on("device.status", handleDeviceStatus);
    on("command.updated", handleCommandUpdate);
    return () => {
      off("telemetry.updated", handleTelemetry);
      off("device.status", handleDeviceStatus);
      off("command.updated", handleCommandUpdate);
    };
  }, [on, off, handleTelemetry, handleDeviceStatus, handleCommandUpdate]);

  // ── Subscribe / Unsubscribe ───────────────────────────────────────────────
  function handleSubscribe(deviceId: string) {
    setSubscribedIds((prev) => {
      const next = new Set(prev);
      next.add(deviceId);
      return next;
    });
    subscribe(deviceId);
  }

  function handleUnsubscribe(deviceId: string) {
    setSubscribedIds((prev) => {
      const next = new Set(prev);
      next.delete(deviceId);
      return next;
    });
    unsubscribe(deviceId);
  }

  function handleSubscribeAll() {
    devices.forEach((d) => handleSubscribe(d.deviceId));
  }

  // ── Render ────────────────────────────────────────────────────────────────
  const onlineCount = Object.values(deviceStatuses).filter(
    (s) => s === "ONLINE"
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-black">
              Real-Time
            </span>
          </div>
          <h1 className="text-3xl font-bold text-black tracking-tight leading-none">
            Live Monitoring
          </h1>
          <p className="text-sm text-[#6b6b6b] mt-1">
            WebSocket stream from connected IoT devices
          </p>
        </div>

        <div className="flex items-center gap-4">
          <WSStatusBadge status={status} />
          {devices.length > 0 && subscribedIds.size < devices.length && (
            <Button variant="secondary" size="sm" onClick={handleSubscribeAll}>
              Watch All
            </Button>
          )}
          {subscribedIds.size > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                subscribedIds.forEach((id) => handleUnsubscribe(id));
              }}
            >
              Unwatch All
            </Button>
          )}
        </div>
      </div>

      {/* Stats strip */}
      {Object.keys(deviceStatuses).length > 0 && (
        <div className="flex gap-4">
          {[
            { label: "Online", value: onlineCount, color: "text-[#2dc653]" },
            {
              label: "Offline",
              value:
                Object.keys(deviceStatuses).length -
                onlineCount,
              color: "text-[#e63946]",
            },
            { label: "Watching", value: subscribedIds.size, color: "text-[#f5c400]" },
            { label: "Events", value: liveFeed.length, color: "text-[#1d70b8]" },
          ].map((s) => (
            <div
              key={s.label}
              className="flex-1 border-2 border-black bg-white shadow-[2px_2px_0px_#000] px-4 py-3"
            >
              <p className={`text-2xl font-bold ${s.color} font-mono`}>{s.value}</p>
              <p className="text-[10px] uppercase tracking-widest text-[#6b6b6b] mt-0.5">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Device grid */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#6b6b6b]">
            Devices ({devices.length})
          </h2>

          {devicesQuery.isLoading && <LoadingState message="Loading devices..." />}

          {!devicesQuery.isLoading && devices.length === 0 && (
            <EmptyState
              title="No devices"
              description="Add a device first to start monitoring."
            />
          )}

          <div className="space-y-3">
            {devices.map((device) => (
              <DeviceMonitorCard
                key={device.id}
                device={device}
                isSubscribed={subscribedIds.has(device.deviceId)}
                liveStatus={deviceStatuses[device.deviceId] ?? device.status}
                lastTelemetry={lastTelemetry[device.deviceId] ?? {}}
                onSubscribe={() => handleSubscribe(device.deviceId)}
                onUnsubscribe={() => handleUnsubscribe(device.deviceId)}
              />
            ))}
          </div>
        </div>

        {/* Live feed */}
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#6b6b6b] mb-3">
            Event Stream
          </h2>
          <LiveFeedCard
            points={liveFeed}
            onClear={() => setLiveFeed([])}
          />

          {status !== "connected" && (
            <div className="mt-3 border-2 border-[#f5c400] bg-white p-4 shadow-[2px_2px_0px_#f5c400]">
              <p className="text-xs font-bold text-black uppercase tracking-widest">
                ⚡ WebSocket {status}
              </p>
              <p className="text-xs text-[#6b6b6b] mt-1">
                {status === "connecting"
                  ? "Establishing connection to WebSocket server..."
                  : status === "error"
                    ? "Connection failed. Retrying automatically..."
                    : "Not connected. Reload the page if issue persists."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
