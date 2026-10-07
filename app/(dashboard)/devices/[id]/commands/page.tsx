"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import { sendCommandApi, getCommandsApi } from "@/api/commands.api";
import { getDatastreamsApi } from "@/api/datastreams.api";
import { getDeviceByIdApi } from "@/api/devices.api";
import { getTelemetryApi } from "@/api/telemetry.api";
import { useDeviceWS } from "@/features/ws/WSProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LoadingState, EmptyState } from "@/components/ui/States";
import { PermissionGate } from "@/features/auth/PermissionGate";
import type { Datastream } from "@/types/device.types";
import type { Command, CommandStatus } from "@/types/telemetry.types";
import type { WSEvent } from "@/utils/ws";
import { DataTypeInput } from "@/components/commands/DataTypeInput";
import { RealtimePositionBanner } from "@/components/commands/RealtimePositionBanner";
import { CommandHistory } from "@/components/commands/CommandHistory";
import { DeviceBreadcrumb, DeviceSubNav } from "@/components/devices/DeviceSubNav";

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
  const [realtimePositions, setRealtimePositions] = useState<
    Record<string, { value: string | number | boolean; time?: string }>
  >({});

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

  // Query latest telemetry points to populate initial real-time positions
  const latestTelemetryQuery = useQuery({
    queryKey: ["telemetry-latest-commands", deviceId],
    queryFn: () => getTelemetryApi(deviceId, { limit: 50 }),
    select: (r) => r.data?.points ?? [],
    enabled: Boolean(deviceId),
    refetchInterval: 10_000,
  });

  useEffect(() => {
    if (!latestTelemetryQuery.data) return;
    setRealtimePositions((prev) => {
      const next = { ...prev };
      for (const pt of latestTelemetryQuery.data) {
        if (!next[pt.datastream] || new Date(pt.time) > new Date(next[pt.datastream].time || 0)) {
          next[pt.datastream] = { value: pt.value, time: pt.time };
        }
      }
      return next;
    });
  }, [latestTelemetryQuery.data]);

  // Real-time WebSocket subscriptions
  useDeviceWS(deviceQuery.data?.deviceId ?? "", {
    "telemetry.updated": (msg: WSEvent) => {
      const payload = msg.data as { timestamp?: string; data?: Record<string, unknown> } | undefined;
      if (payload?.data) {
        const timestamp = payload.timestamp || new Date().toISOString();
        setRealtimePositions((prev) => {
          const next = { ...prev };
          for (const [key, val] of Object.entries(payload.data!)) {
            next[key] = { value: val as string | number | boolean, time: timestamp };
          }
          return next;
        });
      }
    },
    "command.updated": (msg: WSEvent) => {
      qc.invalidateQueries({ queryKey: ["commands", deviceId] });
      const payload = msg.data as { datastream?: string; value?: unknown } | undefined;
      if (payload?.datastream && payload?.value !== undefined) {
        setRealtimePositions((prev) => ({
          ...prev,
          [payload.datastream!]: {
            value: payload.value as string | number | boolean,
            time: new Date().toISOString(),
          },
        }));
      }
    },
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
  const device = deviceQuery.data;

  const handleSelectDatastream = (ds: Datastream) => {
    setSelectedDs(ds);
    const currentPos = realtimePositions[ds.key]?.value;
    if (ds.dataType === "BOOLEAN") {
      setInputValue(currentPos !== undefined ? String(currentPos) : "false");
    } else if (currentPos !== undefined) {
      setInputValue(String(currentPos));
    } else if (ds.minValue != null) {
      setInputValue(String(ds.minValue));
    } else {
      setInputValue("");
    }
    setSendError(null);
    setLastSent(null);
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <DeviceBreadcrumb
        deviceId={deviceId}
        deviceName={device?.name}
        currentPage="Commands"
      />

      <div>
        <h1 className="text-3xl font-bold text-black tracking-tight leading-none">Commands</h1>
        <p className="text-sm text-[#6b6b6b] mt-1">Send commands to device and inspect history.</p>
      </div>

      {/* Sub-nav */}
      <DeviceSubNav deviceId={deviceId} activeTab="Commands" />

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
                            onClick={() => handleSelectDatastream(ds)}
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
                            <div className="text-right flex flex-col items-end gap-1">
                              <span className="text-[10px] font-bold uppercase border border-black px-2 py-0.5 bg-white">
                                {ds.direction}
                              </span>
                              {realtimePositions[ds.key] !== undefined && (
                                <span className="text-[10px] font-mono font-bold text-black bg-[#fdfdfd] border border-black px-1.5 py-0.5">
                                  Pos: {String(realtimePositions[ds.key].value)}
                                  {ds.unit ? ` ${ds.unit}` : ""}
                                </span>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Real-time Position banner */}
                    {selectedDs && (
                      <RealtimePositionBanner
                        datastream={selectedDs}
                        position={realtimePositions[selectedDs.key]}
                        onSync={setInputValue}
                      />
                    )}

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
          <CommandHistory
            commands={commands}
            total={totalCommands}
            page={histPage}
            pageSize={CMD_PAGE_SIZE}
            filterStatus={filterStatus}
            isLoading={commandQuery.isLoading}
            isFetching={commandQuery.isFetching}
            isError={commandQuery.isError}
            onFilterChange={(s) => {
              setFilterStatus(s);
              setHistPage(0);
            }}
            onPageChange={setHistPage}
            onRetry={() => commandQuery.refetch()}
          />
        </div>
      </div>
    </div>
  );
}
