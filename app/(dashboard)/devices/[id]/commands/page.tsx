"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import { sendCommandApi, getCommandsApi } from "@/api/commands.api";
import { getDatastreamsApi } from "@/api/datastreams.api";
import { getDeviceByIdApi } from "@/api/devices.api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LoadingState, EmptyState, ErrorState } from "@/components/ui/States";
import { PermissionGate } from "@/features/auth/PermissionGate";
import type { Datastream } from "@/types/device.types";
import type { Command, CommandStatus } from "@/types/telemetry.types";

// ─── Status badge ─────────────────────────────────────────────────────────────
type BadgeVariant = "pending" | "info" | "success" | "error" | "warning";
const statusVariant: Record<CommandStatus, BadgeVariant> = {
  PENDING: "pending",
  SENT: "info",
  SUCCESS: "success",
  FAILED: "error",
  TIMEOUT: "warning",
};

// ─── Dynamic input based on DataType ──────────────────────────────────────────
function DataTypeInput({
  datastream,
  value,
  onChange,
}: {
  datastream: Datastream;
  value: string;
  onChange: (v: string) => void;
}) {
  const base =
    "w-full px-4 py-2.5 text-sm font-medium bg-white text-black border-2 border-black focus:outline-none focus:ring-3 focus:ring-[#f5c400]";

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
            placeholder={`${datastream.minValue ?? 0} – ${datastream.maxValue ?? 100}`}
            className={base}
            min={datastream.minValue ?? undefined}
            max={datastream.maxValue ?? undefined}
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
        <div className="space-y-2">
          <div className="flex gap-2 items-center">
            <input
              type="number"
              step="0.01"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={`${datastream.minValue ?? 0} – ${datastream.maxValue ?? 100}`}
              className={base}
              min={datastream.minValue ?? undefined}
              max={datastream.maxValue ?? undefined}
            />
            {datastream.unit && (
              <span className="text-xs font-bold text-[#6b6b6b] border-2 border-black px-3 py-2.5 bg-[#f9f9f9] whitespace-nowrap">
                {datastream.unit}
              </span>
            )}
          </div>
          {datastream.minValue != null && datastream.maxValue != null && (
            <input
              type="range"
              min={datastream.minValue}
              max={datastream.maxValue}
              step="0.01"
              value={value || datastream.minValue}
              onChange={(e) => onChange(e.target.value)}
              className="w-full accent-[#f5c400]"
            />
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

// ─── Page ────────────────────────────────────────────────────────────────────

const CMD_PAGE_SIZE = 10;

export default function CommandsPage() {
  const params = useParams<{ id: string }>();
  const deviceId = params.id;
  const qc = useQueryClient();

  // Form state
  const [selectedDs, setSelectedDs] = useState<Datastream | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [sendError, setSendError] = useState<string | null>(null);
  const [lastSent, setLastSent] = useState<Command | null>(null);

  // History filters
  const [histPage, setHistPage] = useState(0);
  const [filterStatus, setFilterStatus] = useState<CommandStatus | "">("");

  // ── Queries ───────────────────────────────────────────────────────────────
  const deviceQuery = useQuery({
    queryKey: ["device", deviceId],
    queryFn: () => getDeviceByIdApi(deviceId),
    select: (r) => r.data,
  });

  const dsQuery = useQuery({
    queryKey: ["datastreams", deviceId],
    queryFn: () => getDatastreamsApi(deviceId),
    select: (r) =>
      (r.data ?? []).filter(
        (ds: Datastream) => ds.direction === "WRITE" || ds.direction === "READ_WRITE"
      ),
  });

  const commandQuery = useQuery({
    queryKey: ["commands", deviceId, histPage, filterStatus],
    queryFn: () =>
      getCommandsApi(deviceId, {
        skip: histPage * CMD_PAGE_SIZE,
        take: CMD_PAGE_SIZE,
        status: filterStatus || undefined,
      }),
    select: (r) => r.data,
    refetchInterval: 5000, // Poll every 5s for status updates
  });

  // ── Send command mutation ─────────────────────────────────────────────────
  const sendMutation = useMutation({
    mutationFn: () => {
      if (!selectedDs) throw new Error("Select a datastream first");
      let parsed: string | number | boolean = inputValue;
      if (selectedDs.dataType === "BOOLEAN") parsed = inputValue === "true";
      else if (selectedDs.dataType === "INTEGER") parsed = parseInt(inputValue, 10);
      else if (selectedDs.dataType === "DOUBLE") parsed = parseFloat(inputValue);

      return sendCommandApi(deviceId, {
        datastream: selectedDs.key,
        value: parsed,
      });
    },
    onSuccess: (res) => {
      if (res.success && res.data) {
        setLastSent(res.data);
        setInputValue("");
        setSendError(null);
        qc.invalidateQueries({ queryKey: ["commands", deviceId] });
      } else {
        setSendError(res.error?.message ?? "Failed to send command");
      }
    },
    onError: (err) => {
      setSendError(err instanceof Error ? err.message : "Failed to send command");
    },
  });

  const writableStreams = dsQuery.data ?? [];
  const commands = commandQuery.data?.commands ?? [];
  const totalCommands = commandQuery.data?.total ?? 0;
  const totalPages = Math.ceil(totalCommands / CMD_PAGE_SIZE);
  const device = deviceQuery.data;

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
        <span className="text-black font-bold">Commands</span>
      </nav>

      {/* Sub-nav */}
      <div className="flex border-b-2 border-black">
        {subNav.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            className={`px-5 py-3 text-xs font-bold uppercase tracking-widest border-r-2 border-black transition-all
              ${tab.label === "Commands" ? "bg-[#f5c400] text-black" : "bg-white text-[#6b6b6b] hover:bg-[#f9f9f9] hover:text-black"}`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div>
        <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-black">Phase 6</span>
        </div>
        <h1 className="text-3xl font-bold text-black tracking-tight leading-none">Commands</h1>
        <p className="text-sm text-[#6b6b6b] mt-1">Send commands to device and inspect history.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* ── Command Form ────────────────────────────────────────────── */}
        <div className="lg:col-span-2">
          <PermissionGate
            permission="COMMAND_CREATE"
            fallback={
              <Card shadow="md" padding="md">
                <p className="text-xs text-[#909090]">
                  You don&apos;t have permission to send commands.
                </p>
              </Card>
            }
          >
            <Card shadow="md" padding="md">
              <Card.Header>
                <Card.Title>Send Command</Card.Title>
              </Card.Header>
              <Card.Body>
                {dsQuery.isLoading && <LoadingState message="Loading datastreams..." />}

                {!dsQuery.isLoading && writableStreams.length === 0 && (
                  <EmptyState
                    title="No writable datastreams"
                    description="Add a datastream with WRITE or READ_WRITE direction first."
                  />
                )}

                {!dsQuery.isLoading && writableStreams.length > 0 && (
                  <div className="space-y-4">
                    {/* Datastream selector */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
                        Datastream
                      </label>
                      <div className="grid gap-2">
                        {writableStreams.map((ds) => (
                          <button
                            key={ds.key}
                            type="button"
                            onClick={() => {
                              setSelectedDs(ds);
                              setInputValue(ds.dataType === "BOOLEAN" ? "false" : "");
                              setSendError(null);
                              setLastSent(null);
                            }}
                            className={`flex items-center justify-between px-4 py-3 border-2 text-left transition-all
                              ${selectedDs?.key === ds.key
                                ? "border-[#f5c400] bg-[#f5c400] shadow-[2px_2px_0px_#000]"
                                : "border-black bg-white hover:bg-[#f9f9f9]"
                              }`}
                          >
                            <div>
                              <p className="text-xs font-bold text-black">{ds.name}</p>
                              <p className="text-[10px] font-mono text-[#6b6b6b]">
                                {ds.key} · {ds.dataType}
                                {ds.unit ? ` · ${ds.unit}` : ""}
                              </p>
                            </div>
                            <span className="text-[10px] font-bold uppercase border border-black px-2 py-0.5 bg-white">
                              {ds.direction}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Value input */}
                    {selectedDs && (
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
                          Value — {selectedDs.dataType}
                          {selectedDs.unit && ` (${selectedDs.unit})`}
                        </label>
                        <DataTypeInput
                          datastream={selectedDs}
                          value={inputValue}
                          onChange={setInputValue}
                        />
                      </div>
                    )}

                    {/* Last sent success */}
                    {lastSent && (
                      <div className="border-2 border-[#2dc653] bg-white p-3 shadow-[2px_2px_0px_#2dc653]">
                        <p className="text-xs font-bold text-[#2dc653] uppercase tracking-wide">
                          ✓ Command sent
                        </p>
                        <p className="text-[10px] font-mono text-[#6b6b6b] mt-1">
                          ID: {lastSent.id.slice(0, 16)}... · Status: {lastSent.status}
                        </p>
                      </div>
                    )}

                    {/* Error */}
                    {sendError && (
                      <div className="border-2 border-[#e63946] bg-white p-3" role="alert">
                        <p className="text-xs font-bold text-[#e63946] uppercase tracking-wide">
                          ⚠ {sendError}
                        </p>
                      </div>
                    )}

                    <Button
                      variant="primary"
                      size="lg"
                      fullWidth
                      loading={sendMutation.isPending}
                      disabled={!selectedDs || (!inputValue && selectedDs?.dataType !== "BOOLEAN")}
                      onClick={() => sendMutation.mutate()}
                      id="send-command-btn"
                    >
                      ▶ Send Command
                    </Button>
                  </div>
                )}
              </Card.Body>
            </Card>
          </PermissionGate>
        </div>

        {/* ── Command History ─────────────────────────────────────────── */}
        <div className="lg:col-span-3 space-y-4">
          <Card shadow="md" padding="md">
            <Card.Header>
              <Card.Title>
                Command History
                {commandQuery.isFetching && (
                  <span className="ml-2 text-[10px] font-mono text-[#909090] animate-pulse">
                    ↻ refreshing
                  </span>
                )}
              </Card.Title>

              {/* Status filter */}
              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value as CommandStatus | "");
                  setHistPage(0);
                }}
                className="text-xs font-bold border-2 border-black px-2 py-1 bg-white focus:outline-none focus:ring-3 focus:ring-[#f5c400]"
                id="command-status-filter"
              >
                <option value="">All Status</option>
                {(["PENDING", "SENT", "SUCCESS", "FAILED", "TIMEOUT"] as CommandStatus[]).map(
                  (s) => (
                    <option key={s} value={s}>{s}</option>
                  )
                )}
              </select>
            </Card.Header>
            <Card.Body>
              {commandQuery.isLoading && <LoadingState message="Loading commands..." />}

              {commandQuery.isError && (
                <ErrorState
                  title="Failed to load commands"
                  onRetry={() => commandQuery.refetch()}
                />
              )}

              {!commandQuery.isLoading && commands.length === 0 && (
                <EmptyState
                  title="No commands yet"
                  description="Send your first command using the form."
                />
              )}

              {!commandQuery.isLoading && commands.length > 0 && (
                <div className="space-y-2">
                  {commands.map((cmd) => (
                    <div
                      key={cmd.id}
                      className="flex items-center justify-between border-2 border-[#ececec] px-4 py-3 hover:border-black transition-all group"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <code className="text-xs font-mono font-bold text-black">
                            {cmd.datastream?.key ?? cmd.datastreamId.slice(0, 8)}
                          </code>
                          {cmd.datastream?.name && (
                            <span className="text-[10px] text-[#6b6b6b]">
                              {cmd.datastream.name}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-sm font-bold text-black font-mono bg-[#f5c400] px-2 py-0.5">
                            {cmd.value}
                          </span>
                          <span className="text-[10px] font-mono text-[#909090]">
                            {new Date(cmd.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 ml-4">
                        <Badge variant={statusVariant[cmd.status]}>
                          {cmd.status}
                        </Badge>
                        {cmd.ackedAt && (
                          <span className="text-[9px] font-mono text-[#909090]">
                            acked {new Date(cmd.ackedAt).toLocaleTimeString()}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t-2 border-[#ececec]">
                  <p className="text-[10px] font-mono text-[#6b6b6b]">
                    Page {histPage + 1} / {totalPages} — {totalCommands} total
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={histPage === 0}
                      onClick={() => setHistPage((p) => p - 1)}
                    >
                      ← Prev
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={histPage >= totalPages - 1}
                      onClick={() => setHistPage((p) => p + 1)}
                    >
                      Next →
                    </Button>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
}
