"use client";

import { useState } from "react";
import { useAuth } from "@/features/auth/useAuth";
import { useToast } from "@/components/ui/Toast";
import { useWS } from "@/features/ws/WSProvider";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { Metadata } from "next";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { status: wsStatus } = useWS();
  const { success, info } = useToast();

  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  }

  function copyUserId() {
    if (user?.id) {
      navigator.clipboard.writeText(user.id);
      info("User ID copied to clipboard");
    }
  }

  const wsMap: Record<string, { variant: "online" | "offline" | "warning" | "unknown"; label: string }> = {
    connected:    { variant: "online",   label: "Connected" },
    connecting:   { variant: "warning",  label: "Connecting..." },
    error:        { variant: "offline",  label: "Error" },
    disconnected: { variant: "unknown",  label: "Disconnected" },
  };
  const wsInfo = wsMap[wsStatus] ?? wsMap.disconnected;

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-black">Account</span>
        </div>
        <h1 className="text-3xl font-bold text-black tracking-tight leading-none">Settings</h1>
        <p className="text-sm text-[#6b6b6b] mt-1">Account information and session management.</p>
      </div>

      {/* Profile */}
      <Card shadow="md" padding="md">
        <Card.Header>
          <Card.Title>Profile</Card.Title>
        </Card.Header>
        <Card.Body>
          <dl className="space-y-4">
            {[
              { label: "First Name", value: user?.firstName },
              { label: "Last Name", value: user?.lastName },
              { label: "Email", value: user?.email },
              {
                label: "Role",
                value:
                  typeof user?.role === "string"
                    ? user.role
                    : (user?.role as { name?: string } | undefined)?.name ?? "—",
              },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between border-b border-[#ececec] pb-3 last:border-0 last:pb-0">
                <dt className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
                  {item.label}
                </dt>
                <dd className="text-sm font-bold text-black">{item.value ?? "—"}</dd>
              </div>
            ))}
            {/* User ID with copy */}
            <div className="flex items-center justify-between">
              <dt className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
                User ID
              </dt>
              <div className="flex items-center gap-2">
                <code className="text-[10px] font-mono text-[#6b6b6b] bg-[#f9f9f9] border border-[#d9d9d9] px-2 py-0.5">
                  {user?.id?.slice(0, 16)}...
                </code>
                <Button variant="ghost" size="sm" onClick={copyUserId}>
                  Copy
                </Button>
              </div>
            </div>
          </dl>
        </Card.Body>
      </Card>

      {/* Permissions */}
      <Card shadow="md" padding="md">
        <Card.Header>
          <Card.Title>Permissions</Card.Title>
        </Card.Header>
        <Card.Body>
          {user?.permissions && user.permissions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {user.permissions.map((p) => (
                <Badge key={p} variant="info">
                  {p}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#909090]">No permissions assigned.</p>
          )}
        </Card.Body>
      </Card>

      {/* System */}
      <Card shadow="md" padding="md">
        <Card.Header>
          <Card.Title>System</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="space-y-3">
            {[
              {
                label: "API Endpoint",
                value: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api/v1",
                mono: true,
              },
              {
                label: "WebSocket",
                value: process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:3001/ws",
                mono: true,
              },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between border-b border-[#ececec] pb-3 last:border-0 last:pb-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
                  {item.label}
                </span>
                <code className="text-[10px] font-mono text-[#4a4a4a]">{item.value}</code>
              </div>
            ))}
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
                WS Status
              </span>
              <Badge variant={wsInfo.variant}>{wsInfo.label}</Badge>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Logout */}
      <Card shadow="md" padding="md">
        <Card.Header>
          <Card.Title>Session</Card.Title>
        </Card.Header>
        <Card.Body>
          <p className="text-sm text-[#6b6b6b] mb-4">
            Logging out will clear your session and disconnect from all devices.
          </p>
          <Button
            variant="danger"
            size="md"
            loading={loggingOut}
            onClick={handleLogout}
            id="logout-btn"
          >
            Sign Out
          </Button>
        </Card.Body>
      </Card>
    </div>
  );
}
