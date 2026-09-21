"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useAuth } from "@/features/auth/useAuth";
import { useWS } from "@/features/ws/WSProvider";
import { getDevicesApi } from "@/api/devices.api";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LoadingState } from "@/components/ui/States";
import type { DeviceStatus } from "@/types/device.types";

// ─── WS Connection pill ───────────────────────────────────────────────────────
function WSPill({ status }: { status: string }) {
  const map: Record<string, { color: string; text: string; dot: string }> = {
    connected:    { color: "bg-[#2dc653]/10 border-[#2dc653]", text: "text-[#2dc653]", dot: "bg-[#2dc653]" },
    connecting:   { color: "bg-[#f5c400]/10 border-[#f5c400]", text: "text-[#f5c400]", dot: "bg-[#f5c400]" },
    error:        { color: "bg-[#e63946]/10 border-[#e63946]", text: "text-[#e63946]", dot: "bg-[#e63946]" },
    disconnected: { color: "bg-[#909090]/10 border-[#909090]", text: "text-[#909090]", dot: "bg-[#909090]" },
  };
  const s = map[status] ?? map.disconnected;
  const label: Record<string, string> = {
    connected: "WS Live", connecting: "WS Connecting", error: "WS Error", disconnected: "WS Offline",
  };
  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 border ${s.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot} ${status === "connected" ? "animate-ping" : ""}`} />
      <span className={`text-[10px] font-bold uppercase tracking-widest ${s.text}`}>
        {label[status] ?? "WS Offline"}
      </span>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  sub,
  accent,
  loading,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent?: string;
  loading?: boolean;
}) {
  return (
    <Card shadow="md" padding="md">
      <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">{label}</p>
      {loading ? (
        <div className="h-8 w-12 bg-[#ececec] animate-pulse mt-1" />
      ) : (
        <p className={`text-3xl font-bold font-mono mt-1 ${accent ?? "text-black"}`}>{value}</p>
      )}
      {sub && <p className="text-xs text-[#909090] mt-0.5">{sub}</p>}
    </Card>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user } = useAuth();
  const { status: wsStatus } = useWS();

  // Fetch first 50 devices — enough for overview stats
  const devicesQuery = useQuery({
    queryKey: ["devices", 0],
    queryFn: () => getDevicesApi({ skip: 0, take: 50 }),
    select: (r) => r.data,
    refetchInterval: 60_000, // refresh every minute
  });

  const devices = devicesQuery.data?.devices ?? [];
  const total = devicesQuery.data?.total ?? 0;

  const stats = useMemo(() => {
    const byStatus = (s: DeviceStatus) =>
      devices.filter((d) => d.status === s).length;
    return {
      total,
      online: byStatus("ONLINE"),
      offline: byStatus("OFFLINE"),
      unknown: byStatus("UNKNOWN"),
    };
  }, [devices, total]);

  const recentDevices = devices.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* ── Header ────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-black">Overview</span>
          </div>
          <h1 className="text-3xl font-bold text-black tracking-tight leading-none">Dashboard</h1>
          <p className="text-sm text-[#6b6b6b] mt-1">
            Welcome back, <span className="font-bold text-black">{user?.firstName}</span>.
            Here&apos;s your system overview.
          </p>
        </div>
        <WSPill status={wsStatus} />
      </div>

      {/* ── Stats grid ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Devices"
          value={stats.total}
          sub="registered"
          loading={devicesQuery.isLoading}
        />
        <StatCard
          label="Online"
          value={stats.online}
          sub="active now"
          accent="text-[#2dc653]"
          loading={devicesQuery.isLoading}
        />
        <StatCard
          label="Offline"
          value={stats.offline}
          sub="unreachable"
          accent="text-[#e63946]"
          loading={devicesQuery.isLoading}
        />
        <StatCard
          label="Unknown"
          value={stats.unknown}
          sub="no recent data"
          accent="text-[#909090]"
          loading={devicesQuery.isLoading}
        />
      </div>

      {/* ── Middle grid ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Devices */}
        <Card shadow="md" padding="md">
          <Card.Header>
            <Card.Title>Recent Devices</Card.Title>
            <Link
              href="/devices"
              className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b] hover:text-black transition-colors"
            >
              View All →
            </Link>
          </Card.Header>
          <Card.Body>
            {devicesQuery.isLoading && <LoadingState message="Loading..." />}
            {!devicesQuery.isLoading && recentDevices.length === 0 && (
              <div className="py-8 text-center border-2 border-dashed border-[#d9d9d9]">
                <p className="text-xs text-[#909090] font-mono uppercase tracking-widest">
                  No devices yet
                </p>
                <Link
                  href="/devices?new=1"
                  className="inline-block mt-3 text-xs font-bold uppercase tracking-widest text-black border-2 border-black px-4 py-2 hover:bg-[#f5c400] transition-all"
                >
                  + Add your first device
                </Link>
              </div>
            )}
            {!devicesQuery.isLoading && recentDevices.length > 0 && (
              <div className="divide-y divide-[#ececec]">
                {recentDevices.map((device) => (
                  <Link
                    key={device.id}
                    href={`/devices/${device.id}`}
                    className="flex items-center justify-between py-3 group"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-black group-hover:text-[#f5c400] transition-colors truncate">
                        {device.name}
                      </p>
                      <code className="text-[10px] font-mono text-[#6b6b6b]">
                        {device.deviceId}
                      </code>
                    </div>
                    <Badge
                      variant={
                        device.status === "ONLINE"
                          ? "online"
                          : device.status === "OFFLINE"
                          ? "offline"
                          : "unknown"
                      }
                      dot
                    >
                      {device.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </Card.Body>
        </Card>

        {/* System Status */}
        <Card shadow="md" padding="md">
          <Card.Header>
            <Card.Title>System Status</Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="space-y-3">
              {/* Connectivity bar */}
              {total > 0 && (
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
                      Fleet Online
                    </span>
                    <span className="text-[10px] font-mono text-black">
                      {stats.online}/{total}
                    </span>
                  </div>
                  <div className="h-3 border-2 border-black bg-[#f9f9f9] overflow-hidden">
                    <div
                      className="h-full bg-[#2dc653] transition-all duration-700"
                      style={{ width: `${total > 0 ? (stats.online / total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Status items */}
              {[
                {
                  label: "API Server",
                  status: "operational",
                  color: "text-[#2dc653]",
                  icon: "✓",
                },
                {
                  label: "WebSocket",
                  status: wsStatus === "connected" ? "live" : wsStatus,
                  color:
                    wsStatus === "connected"
                      ? "text-[#2dc653]"
                      : wsStatus === "connecting"
                      ? "text-[#f5c400]"
                      : "text-[#e63946]",
                  icon: wsStatus === "connected" ? "✓" : "⚡",
                },
                {
                  label: "MQTT Broker",
                  status: stats.online > 0 ? "active" : "idle",
                  color: stats.online > 0 ? "text-[#2dc653]" : "text-[#909090]",
                  icon: stats.online > 0 ? "✓" : "—",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between border border-[#ececec] px-4 py-3"
                >
                  <span className="text-xs font-bold uppercase tracking-widest text-black">
                    {item.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold ${item.color}`}>{item.icon}</span>
                    <span className={`text-[10px] uppercase tracking-widest font-bold ${item.color}`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* ── Quick Actions ──────────────────────────────────────────────── */}
      <Card shadow="md" padding="md">
        <Card.Header>
          <Card.Title>Quick Actions</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="flex flex-wrap gap-3">
            {[
              { label: "+ Add Device", href: "/devices?new=1", accent: true },
              { label: "All Devices", href: "/devices", accent: false },
              { label: "Live Monitoring", href: "/monitoring", accent: false },
              { label: "Settings", href: "/settings", accent: false },
            ].map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className={`inline-flex items-center px-4 py-2.5 text-xs font-bold uppercase tracking-widest border-2 border-black transition-all duration-100
                  ${action.accent
                    ? "bg-[#f5c400] shadow-[4px_4px_0px_#000] hover:shadow-[2px_2px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px]"
                    : "bg-white shadow-[2px_2px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"
                  }`}
              >
                {action.label} →
              </Link>
            ))}
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}
