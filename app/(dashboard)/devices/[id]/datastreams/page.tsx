"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  getDatastreamsApi,
  createDatastreamApi,
  updateDatastreamApi,
  deleteDatastreamApi,
} from "@/api/datastreams.api";
import { getDeviceByIdApi } from "@/api/devices.api";
import type { Datastream } from "@/types/device.types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LoadingState, EmptyState, ErrorState } from "@/components/ui/States";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  DatastreamForm,
  type DatastreamFormValues,
} from "@/components/datastreams/DatastreamForm";
import { PermissionGate } from "@/features/auth/PermissionGate";

// ─── Direction + Category badges ─────────────────────────────────────────────
type BadgeVariant = "info" | "warning" | "default" | "online" | "offline" | "unknown" | "pending" | "success" | "error";

function DirectionBadge({ direction }: { direction: Datastream["direction"] }) {
  const map: Record<Datastream["direction"], { variant: BadgeVariant; label: string }> = {
    READ: { variant: "info", label: "READ" },
    WRITE: { variant: "warning", label: "WRITE" },
    READ_WRITE: { variant: "success", label: "R/W" },
  };
  const { variant, label } = map[direction];
  return <Badge variant={variant}>{label}</Badge>;
}

function CategoryBadge({ category }: { category: Datastream["category"] }) {
  const map: Record<Datastream["category"], BadgeVariant> = {
    SENSOR: "info",
    ACTUATOR: "warning",
    CUSTOM: "default",
  };
  return <Badge variant={map[category]}>{category}</Badge>;
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function DatastreamsPage() {
  const params = useParams<{ id: string }>();
  const deviceId = params.id;
  const qc = useQueryClient();

  const [showCreate, setShowCreate] = useState(false);
  const [editDs, setEditDs] = useState<Datastream | null>(null);
  const [deleteDs, setDeleteDs] = useState<Datastream | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // ── Queries ───────────────────────────────────────────────────────────────
  const deviceQuery = useQuery({
    queryKey: ["device", deviceId],
    queryFn: () => getDeviceByIdApi(deviceId),
    select: (r) => r.data,
  });

  const dsQuery = useQuery({
    queryKey: ["datastreams", deviceId],
    queryFn: () => getDatastreamsApi(deviceId),
    select: (r) => r.data ?? [],
  });

  // ── Mutations ─────────────────────────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: (payload: Parameters<typeof createDatastreamApi>[1]) =>
      createDatastreamApi(deviceId, payload),
    onSuccess: () => {
      setShowCreate(false);
      setFormError(null);
      qc.invalidateQueries({ queryKey: ["datastreams", deviceId] });
    },
    onError: (err) =>
      setFormError(err instanceof Error ? err.message : "Failed to create datastream"),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      key,
      payload,
    }: {
      key: string;
      payload: Parameters<typeof updateDatastreamApi>[2];
    }) => updateDatastreamApi(deviceId, key, payload),
    onSuccess: () => {
      setEditDs(null);
      setFormError(null);
      qc.invalidateQueries({ queryKey: ["datastreams", deviceId] });
    },
    onError: (err) =>
      setFormError(err instanceof Error ? err.message : "Failed to update datastream"),
  });

  const deleteMutation = useMutation({
    mutationFn: (key: string) => deleteDatastreamApi(deviceId, key),
    onSuccess: () => {
      setDeleteDs(null);
      qc.invalidateQueries({ queryKey: ["datastreams", deviceId] });
    },
  });

  // ── Handlers ──────────────────────────────────────────────────────────────
  async function handleCreate(values: DatastreamFormValues) {
    setFormError(null);
    const res = await createDatastreamApi(deviceId, {
      key: values.key,
      name: values.name,
      dataType: values.dataType,
      unit: values.unit || undefined,
      category: values.category,
      direction: values.direction,
      minValue: values.minValue ? parseFloat(values.minValue) : undefined,
      maxValue: values.maxValue ? parseFloat(values.maxValue) : undefined,
    });
    if (!res.success) {
      setFormError(res.error?.message ?? "Failed to create datastream");
      return;
    }
    setShowCreate(false);
    qc.invalidateQueries({ queryKey: ["datastreams", deviceId] });
  }

  async function handleUpdate(values: DatastreamFormValues) {
    if (!editDs) return;
    setFormError(null);
    const res = await updateDatastreamApi(deviceId, editDs.key, {
      name: values.name,
      unit: values.unit || null,
      category: values.category,
      direction: values.direction,
      minValue: values.minValue ? parseFloat(values.minValue) : null,
      maxValue: values.maxValue ? parseFloat(values.maxValue) : null,
      isActive: values.isActive,
    });
    if (!res.success) {
      setFormError(res.error?.message ?? "Failed to update datastream");
      return;
    }
    setEditDs(null);
    qc.invalidateQueries({ queryKey: ["datastreams", deviceId] });
  }

  const datastreams = dsQuery.data ?? [];
  const device = deviceQuery.data;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Confirm delete */}
      <ConfirmDialog
        open={Boolean(deleteDs)}
        title={`Delete datastream "${deleteDs?.key}"?`}
        description="This will remove the datastream and all associated telemetry data permanently."
        confirmLabel="Delete Datastream"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteDs && deleteMutation.mutate(deleteDs.key)}
        onCancel={() => setDeleteDs(null)}
      />

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => { setShowCreate(false); setFormError(null); }}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <Card shadow="xl" padding="lg">
              <Card.Header>
                <Card.Title>New Datastream</Card.Title>
              </Card.Header>
              <Card.Body>
                <DatastreamForm
                  onSubmit={handleCreate}
                  onCancel={() => { setShowCreate(false); setFormError(null); }}
                  serverError={formError}
                />
              </Card.Body>
            </Card>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editDs && (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => { setEditDs(null); setFormError(null); }}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <Card shadow="xl" padding="lg">
              <Card.Header>
                <Card.Title>Edit Datastream</Card.Title>
              </Card.Header>
              <Card.Body>
                <DatastreamForm
                  isEdit
                  defaultValues={editDs}
                  onSubmit={handleUpdate}
                  onCancel={() => { setEditDs(null); setFormError(null); }}
                  serverError={formError}
                />
              </Card.Body>
            </Card>
          </div>
        </div>
      )}

      {/* ── Header ────────────────────────────────────────────────────── */}
      <div>
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#6b6b6b] font-mono mb-3">
          <Link href="/devices" className="hover:text-black">Devices</Link>
          <span>/</span>
          <Link href={`/devices/${deviceId}`} className="hover:text-black">
            {device?.name ?? deviceId}
          </Link>
          <span>/</span>
          <span className="text-black font-bold">Datastreams</span>
        </nav>

        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-black">
                Phase 4
              </span>
            </div>
            <h1 className="text-3xl font-bold text-black tracking-tight leading-none">
              Datastreams
            </h1>
            <p className="text-sm text-[#6b6b6b] mt-1">
              {datastreams.length} datastream{datastreams.length !== 1 ? "s" : ""} configured
            </p>
          </div>

          <PermissionGate permission="DATASTREAM_MANAGE">
            <Button
              variant="primary"
              size="md"
              onClick={() => { setShowCreate(true); setFormError(null); }}
              id="add-datastream-btn"
            >
              + Add Datastream
            </Button>
          </PermissionGate>
        </div>
      </div>

      {/* Sub-nav */}
      <div className="flex border-b-2 border-black">
        {[
          { label: "Overview", href: `/devices/${deviceId}` },
          { label: "Datastreams", href: `/devices/${deviceId}/datastreams` },
          { label: "Telemetry", href: `/devices/${deviceId}/telemetry` },
          { label: "Commands", href: `/devices/${deviceId}/commands` },
        ].map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            className={`px-5 py-3 text-xs font-bold uppercase tracking-widest border-r-2 border-black transition-all
              ${tab.label === "Datastreams"
                ? "bg-[#f5c400] text-black"
                : "bg-white text-[#6b6b6b] hover:bg-[#f9f9f9] hover:text-black"
              }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* ── Content ─────────────────────────────────────────────────────── */}
      {dsQuery.isLoading && <LoadingState message="Loading datastreams..." />}

      {dsQuery.isError && (
        <ErrorState
          title="Failed to load datastreams"
          onRetry={() => dsQuery.refetch()}
        />
      )}

      {!dsQuery.isLoading && !dsQuery.isError && datastreams.length === 0 && (
        <EmptyState
          title="No datastreams configured"
          description="Add datastreams to define what data this device can send and receive."
          action={
            <PermissionGate permission="DATASTREAM_MANAGE">
              <Button
                variant="primary"
                size="md"
                onClick={() => setShowCreate(true)}
              >
                + Add Datastream
              </Button>
            </PermissionGate>
          }
        />
      )}

      {!dsQuery.isLoading && !dsQuery.isError && datastreams.length > 0 && (
        <div className="border-2 border-black bg-white shadow-[4px_4px_0px_#000] overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-12 bg-[#0d0d0d] border-b-2 border-black">
            {[
              { label: "Key", cols: 2 },
              { label: "Name", cols: 3 },
              { label: "Type", cols: 1 },
              { label: "Unit", cols: 1 },
              { label: "Category", cols: 2 },
              { label: "Direction", cols: 1 },
              { label: "Status", cols: 1 },
              { label: "Actions", cols: 1, right: true },
            ].map((col) => (
              <div
                key={col.label}
                className={`col-span-${col.cols} px-4 py-3 ${col.right ? "text-right" : ""}`}
              >
                <span className={`text-[10px] font-bold uppercase tracking-widest ${col.label === "Key" ? "text-[#f5c400]" : "text-[#909090]"}`}>
                  {col.label}
                </span>
              </div>
            ))}
          </div>

          {/* Rows */}
          {datastreams.map((ds, idx) => (
            <div
              key={ds.key}
              className={`grid grid-cols-12 border-b border-[#ececec] hover:bg-[#f9f9f9] transition-colors ${idx === datastreams.length - 1 ? "border-b-0" : ""}`}
            >
              {/* Key */}
              <div className="col-span-2 px-4 py-3 flex items-center">
                <code className="text-xs font-mono font-bold text-black bg-[#f9f9f9] border border-[#d9d9d9] px-2 py-1">
                  {ds.key}
                </code>
              </div>
              {/* Name */}
              <div className="col-span-3 px-4 py-3 flex flex-col justify-center">
                <span className="text-sm font-bold text-black">{ds.name}</span>
              </div>
              {/* DataType */}
              <div className="col-span-1 px-4 py-3 flex items-center">
                <span className="text-xs font-mono font-bold text-[#4a4a4a]">{ds.dataType}</span>
              </div>
              {/* Unit */}
              <div className="col-span-1 px-4 py-3 flex items-center">
                <span className="text-xs font-mono text-[#6b6b6b]">{ds.unit ?? "—"}</span>
              </div>
              {/* Category */}
              <div className="col-span-2 px-4 py-3 flex items-center">
                <CategoryBadge category={ds.category} />
              </div>
              {/* Direction */}
              <div className="col-span-1 px-4 py-3 flex items-center">
                <DirectionBadge direction={ds.direction} />
              </div>
              {/* isActive */}
              <div className="col-span-1 px-4 py-3 flex items-center">
                <Badge variant={ds.isActive ? "online" : "offline"}>
                  {ds.isActive ? "ON" : "OFF"}
                </Badge>
              </div>
              {/* Actions */}
              <div className="col-span-1 px-4 py-3 flex items-center justify-end gap-1">
                <PermissionGate permission="DATASTREAM_MANAGE">
                  <button
                    onClick={() => { setEditDs(ds); setFormError(null); }}
                    className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 border-2 border-black hover:bg-[#f5c400] transition-all"
                    aria-label={`Edit ${ds.key}`}
                  >
                    ✎
                  </button>
                  <button
                    onClick={() => setDeleteDs(ds)}
                    className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 border-2 border-[#e63946] text-[#e63946] hover:bg-[#e63946] hover:text-white transition-all"
                    aria-label={`Delete ${ds.key}`}
                  >
                    ✕
                  </button>
                </PermissionGate>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
