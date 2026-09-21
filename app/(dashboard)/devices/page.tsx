"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  getDevicesApi,
  createDeviceApi,
  updateDeviceApi,
  deleteDeviceApi,
} from "@/api/devices.api";
import type { Device, DeviceCredentials } from "@/types/device.types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LoadingState, EmptyState, ErrorState } from "@/components/ui/States";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DeviceForm, type DeviceFormValues } from "@/components/devices/DeviceForm";
import { CredentialsBanner } from "@/components/devices/CredentialsBanner";
import { PermissionGate } from "@/features/auth/PermissionGate";
import type { DeviceStatus } from "@/types/device.types";

const PAGE_SIZE = 10;

// ─── Device Status Badge mapping ─────────────────────────────────────────────
type BadgeVariant = "online" | "offline" | "unknown";
const statusVariant: Record<DeviceStatus, BadgeVariant> = {
  ONLINE: "online",
  OFFLINE: "offline",
  UNKNOWN: "unknown",
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function formatLastSeen(ts?: string | null) {
  if (!ts) return "Never";
  const d = new Date(ts);
  return d.toLocaleString();
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function DevicesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const qc = useQueryClient();

  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");

  // Modal state
  const [showCreateModal, setShowCreateModal] = useState(
    searchParams.get("new") === "1"
  );

  // Auto-clean the ?new=1 param from URL after opening modal
  useEffect(() => {
    if (searchParams.get("new") === "1") {
      router.replace("/devices", { scroll: false });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [editDevice, setEditDevice] = useState<Device | null>(null);
  const [deleteDevice, setDeleteDevice] = useState<Device | null>(null);
  const [newCredentials, setNewCredentials] = useState<DeviceCredentials | null>(null);

  // Form server error
  const [formError, setFormError] = useState<string | null>(null);

  // ── Query ──────────────────────────────────────────────────────────────────
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["devices", page],
    queryFn: () => getDevicesApi({ skip: page * PAGE_SIZE, take: PAGE_SIZE }),
    select: (res) => res.data,
  });

  // ── Mutations ─────────────────────────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: createDeviceApi,
    onSuccess: (res) => {
      if (res.success && res.data) {
        setNewCredentials(res.data.credentials);
        setShowCreateModal(false);
        qc.invalidateQueries({ queryKey: ["devices"] });
      }
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : "Failed to create device");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof updateDeviceApi>[1] }) =>
      updateDeviceApi(id, payload),
    onSuccess: () => {
      setEditDevice(null);
      qc.invalidateQueries({ queryKey: ["devices"] });
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : "Failed to update device");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteDeviceApi(id),
    onSuccess: () => {
      setDeleteDevice(null);
      qc.invalidateQueries({ queryKey: ["devices"] });
    },
  });

  // ── Handlers ──────────────────────────────────────────────────────────────
  async function handleCreate(values: DeviceFormValues) {
    setFormError(null);
    const res = await createDeviceApi({
      deviceId: values.deviceId || undefined,
      name: values.name,
      description: values.description,
      firmwareVersion: values.firmwareVersion,
    });
    if (!res.success) {
      setFormError(res.error?.message ?? "Failed to create device");
      return;
    }
    if (res.data) {
      setNewCredentials(res.data.credentials);
      setShowCreateModal(false);
      qc.invalidateQueries({ queryKey: ["devices"] });
    }
  }

  async function handleUpdate(values: DeviceFormValues) {
    if (!editDevice) return;
    setFormError(null);
    const res = await updateDeviceApi(editDevice.id, {
      name: values.name,
      description: values.description,
      firmwareVersion: values.firmwareVersion,
    });
    if (!res.success) {
      setFormError(res.error?.message ?? "Failed to update device");
      return;
    }
    setEditDevice(null);
    qc.invalidateQueries({ queryKey: ["devices"] });
  }

  // ── Filtered list (client-side search) ────────────────────────────────────
  const devices = data?.devices ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const filtered = search.trim()
    ? devices.filter(
        (d) =>
          d.name.toLowerCase().includes(search.toLowerCase()) ||
          d.deviceId.toLowerCase().includes(search.toLowerCase())
      )
    : devices;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Credentials one-time modal */}
      {newCredentials && (
        <CredentialsBanner
          credentials={newCredentials}
          onDismiss={() => setNewCredentials(null)}
        />
      )}

      {/* Confirm delete dialog */}
      <ConfirmDialog
        open={Boolean(deleteDevice)}
        title={`Delete "${deleteDevice?.name}"?`}
        description="This action is permanent. All datastreams, telemetry, and commands for this device will also be removed."
        confirmLabel="Delete Device"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteDevice && deleteMutation.mutate(deleteDevice.id)}
        onCancel={() => setDeleteDevice(null)}
      />

      {/* Create modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => { setShowCreateModal(false); setFormError(null); }}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-lg mx-4">
            <Card shadow="xl" padding="lg">
              <Card.Header>
                <Card.Title>Add New Device</Card.Title>
              </Card.Header>
              <Card.Body>
                <DeviceForm
                  onSubmit={handleCreate}
                  onCancel={() => { setShowCreateModal(false); setFormError(null); }}
                  serverError={formError}
                />
              </Card.Body>
            </Card>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editDevice && (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => { setEditDevice(null); setFormError(null); }}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-lg mx-4">
            <Card shadow="xl" padding="lg">
              <Card.Header>
                <Card.Title>Edit Device</Card.Title>
                <code className="text-[10px] font-mono text-[#6b6b6b]">
                  {editDevice.deviceId}
                </code>
              </Card.Header>
              <Card.Body>
                <DeviceForm
                  isEdit
                  defaultValues={editDevice}
                  onSubmit={handleUpdate}
                  onCancel={() => { setEditDevice(null); setFormError(null); }}
                  serverError={formError}
                />
              </Card.Body>
            </Card>
          </div>
        </div>
      )}

      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-black">
              Fleet Management
            </span>
          </div>
          <h1 className="text-3xl font-bold text-black tracking-tight leading-none">
            Devices
          </h1>
          <p className="text-sm text-[#6b6b6b] mt-1">
            {total > 0 ? `${total} device${total !== 1 ? "s" : ""} registered` : "No devices yet"}
          </p>
        </div>

        <PermissionGate permission="DEVICE_CREATE">
          <Button
            variant="primary"
            size="md"
            onClick={() => { setShowCreateModal(true); setFormError(null); }}
            id="add-device-btn"
          >
            + Add Device
          </Button>
        </PermissionGate>
      </div>

      {/* ── Search ──────────────────────────────────────────────────────── */}
      <div className="flex gap-3">
        <input
          type="search"
          placeholder="Search by name or device ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-2.5 text-sm font-medium bg-white text-black border-2 border-black placeholder:text-[#909090] focus:outline-none focus:ring-3 focus:ring-[#f5c400]"
          id="device-search"
        />
        {search && (
          <Button variant="ghost" size="md" onClick={() => setSearch("")}>
            Clear
          </Button>
        )}
      </div>

      {/* ── Content ─────────────────────────────────────────────────────── */}
      {isLoading && <LoadingState message="Loading devices..." />}

      {isError && (
        <ErrorState
          title="Failed to load devices"
          message={error instanceof Error ? error.message : "Unknown error"}
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && filtered.length === 0 && (
        <EmptyState
          title={search ? "No devices match your search" : "No devices yet"}
          description={search ? "Try a different search term" : "Add your first device to get started"}
          action={
            !search ? (
              <PermissionGate permission="DEVICE_CREATE">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => setShowCreateModal(true)}
                >
                  + Add Device
                </Button>
              </PermissionGate>
            ) : undefined
          }
        />
      )}

      {!isLoading && !isError && filtered.length > 0 && (
        <>
          {/* Device Table */}
          <div className="border-2 border-black bg-white shadow-[4px_4px_0px_#000] overflow-hidden">
            {/* Table header */}
            <div className="grid grid-cols-12 gap-0 bg-[#0d0d0d] border-b-2 border-black">
              <div className="col-span-3 px-4 py-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#f5c400]">
                  Name
                </span>
              </div>
              <div className="col-span-3 px-4 py-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#909090]">
                  Device ID
                </span>
              </div>
              <div className="col-span-2 px-4 py-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#909090]">
                  Status
                </span>
              </div>
              <div className="col-span-2 px-4 py-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#909090]">
                  Firmware
                </span>
              </div>
              <div className="col-span-2 px-4 py-3 text-right">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#909090]">
                  Actions
                </span>
              </div>
            </div>

            {/* Rows */}
            {filtered.map((device, idx) => (
              <div
                key={device.id}
                className={`grid grid-cols-12 gap-0 border-b border-[#ececec] hover:bg-[#f9f9f9] transition-colors ${
                  idx === filtered.length - 1 ? "border-b-0" : ""
                }`}
              >
                {/* Name */}
                <div className="col-span-3 px-4 py-4 flex flex-col justify-center">
                  <Link
                    href={`/devices/${device.id}`}
                    className="font-bold text-sm text-black hover:text-[#f5c400] underline-offset-2 hover:underline transition-colors"
                  >
                    {device.name}
                  </Link>
                  {device.description && (
                    <span className="text-xs text-[#6b6b6b] mt-0.5 truncate">
                      {device.description}
                    </span>
                  )}
                </div>

                {/* Device ID */}
                <div className="col-span-3 px-4 py-4 flex items-center">
                  <code className="text-xs font-mono text-[#4a4a4a] bg-[#f9f9f9] px-2 py-1 border border-[#d9d9d9]">
                    {device.deviceId}
                  </code>
                </div>

                {/* Status */}
                <div className="col-span-2 px-4 py-4 flex items-center">
                  <Badge variant={statusVariant[device.status]} dot>
                    {device.status}
                  </Badge>
                </div>

                {/* Firmware */}
                <div className="col-span-2 px-4 py-4 flex items-center">
                  <span className="text-xs font-mono text-[#6b6b6b]">
                    {device.firmwareVersion ?? "—"}
                  </span>
                </div>

                {/* Actions */}
                <div className="col-span-2 px-4 py-4 flex items-center justify-end gap-2">
                  <Link
                    href={`/devices/${device.id}`}
                    className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 border-2 border-black hover:bg-[#f5c400] hover:border-[#f5c400] transition-all"
                  >
                    View
                  </Link>

                  <PermissionGate permission="DEVICE_UPDATE">
                    <button
                      onClick={() => { setEditDevice(device); setFormError(null); }}
                      className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 border-2 border-black hover:bg-[#ececec] transition-all"
                    >
                      Edit
                    </button>
                  </PermissionGate>

                  <PermissionGate permission="DEVICE_DELETE">
                    <button
                      onClick={() => setDeleteDevice(device)}
                      className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 border-2 border-[#e63946] text-[#e63946] hover:bg-[#e63946] hover:text-white transition-all"
                    >
                      Del
                    </button>
                  </PermissionGate>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#6b6b6b] font-mono">
                Page {page + 1} of {totalPages} — {total} total
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page === 0}
                  onClick={() => setPage((p) => p - 1)}
                >
                  ← Prev
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next →
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
