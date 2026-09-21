"use client";

import { useAuth } from "@/features/auth/useAuth";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* ── Page header ───────────────────────────────────────────────── */}
      <div className="flex items-start justify-between">
        <div>
          <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-black">
              Overview
            </span>
          </div>
          <h1 className="text-3xl font-bold text-black tracking-tight leading-none">
            Dashboard
          </h1>
          <p className="text-sm text-[#6b6b6b] mt-1">
            Welcome back,{" "}
            <span className="font-bold text-black">{user?.firstName}</span>.
            Here&apos;s your system overview.
          </p>
        </div>
        <Badge variant="online" dot>
          System Operational
        </Badge>
      </div>

      {/* ── Stats grid ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Devices", value: "—", sub: "Loading..." },
          { label: "Online", value: "—", sub: "Active now" },
          { label: "Offline", value: "—", sub: "Unreachable" },
          { label: "Unknown", value: "—", sub: "No recent data" },
        ].map((stat) => (
          <Card key={stat.label} shadow="md" padding="md">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
              {stat.label}
            </p>
            <p className="text-3xl font-bold text-black mt-1 font-mono">
              {stat.value}
            </p>
            <p className="text-xs text-[#909090] mt-0.5">{stat.sub}</p>
          </Card>
        ))}
      </div>

      {/* ── Coming soon panels ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card shadow="md" padding="md">
          <Card.Header>
            <Card.Title>Recent Devices</Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="py-8 text-center border-2 border-dashed border-[#d9d9d9]">
              <p className="text-xs text-[#909090] font-mono uppercase tracking-widest">
                Device list loads in Phase 3
              </p>
            </div>
          </Card.Body>
        </Card>

        <Card shadow="md" padding="md">
          <Card.Header>
            <Card.Title>Recent Telemetry</Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="py-8 text-center border-2 border-dashed border-[#d9d9d9]">
              <p className="text-xs text-[#909090] font-mono uppercase tracking-widest">
                Charts load in Phase 5
              </p>
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* ── Quick actions ─────────────────────────────────────────────── */}
      <Card shadow="md" padding="md">
        <Card.Header>
          <Card.Title>Quick Actions</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="flex flex-wrap gap-3">
            {[
              { label: "Add Device", href: "/devices/new" },
              { label: "All Devices", href: "/devices" },
              { label: "Live Monitoring", href: "/monitoring" },
            ].map((action) => (
              <a
                key={action.label}
                href={action.href}
                className="inline-flex items-center px-4 py-2 text-xs font-bold uppercase tracking-widest border-2 border-black bg-white shadow-[2px_2px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-100"
              >
                {action.label} →
              </a>
            ))}
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}
