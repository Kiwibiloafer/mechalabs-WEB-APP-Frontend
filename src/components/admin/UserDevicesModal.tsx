"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getAdminUserDevicesApi } from "@/api/admin.api";
import type { AdminUser, AdminDevice } from "@/types/admin.types";

interface UserDevicesModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: AdminUser | null;
}

export function UserDevicesModal({ isOpen, onClose, user }: UserDevicesModalProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "user-devices", user?.id],
    queryFn: async () => {
      if (!user) return { devices: [], total: 0 };
      const res = await getAdminUserDevicesApi(user.id);
      if (!res.success) throw new Error(res.error?.message ?? "Failed to fetch devices");
      return res.data;
    },
    enabled: isOpen && !!user,
  });

  if (!isOpen || !user) return null;

  const devices = (data?.devices ?? []) as AdminDevice[];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-white border-2 border-black p-6 shadow-[6px_6px_0px_#000] max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-black pb-4 mb-4">
          <div>
            <div className="inline-block bg-[#f5c400] px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-black mb-1">
              User Devices
            </div>
            <h2 className="text-xl font-black uppercase tracking-tight text-black">
              {[user.firstName, user.lastName].filter(Boolean).join(" ") || user.email}
            </h2>
            <p className="text-xs text-[#6b6b6b] font-mono">{user.email}</p>
          </div>
          <button
            onClick={onClose}
            className="text-lg font-bold text-[#6b6b6b] hover:text-black p-1 transition-colors"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto flex-1 pr-1 space-y-3">
          {isLoading ? (
            <div className="space-y-3 py-6">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="border-2 border-[#d9d9d9] h-20 bg-[#f9f9f9] animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="border-2 border-[#e63946] p-4 bg-[#fff5f5] text-xs text-[#e63946]">
              {(error as Error).message}
            </div>
          ) : devices.length === 0 ? (
            <div className="border-2 border-dashed border-[#d9d9d9] py-12 text-center">
              <p className="text-xs font-mono text-[#909090] uppercase tracking-widest">
                This user has no registered devices yet
              </p>
            </div>
          ) : (
            devices.map((device) => {
              const isOnline = device.status === "ONLINE";
              return (
                <div
                  key={device.id}
                  className="border-2 border-black p-4 bg-[#fafafa] hover:bg-[#fffbe8] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[2px_2px_0px_#000]"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isOnline ? "bg-[#2dc653]" : "bg-[#909090]"
                        }`}
                      />
                      <span className="text-[10px] font-bold uppercase tracking-widest font-mono text-[#6b6b6b]">
                        {device.status}
                      </span>
                      {device.firmwareVersion && (
                        <span className="text-[9px] font-mono bg-white px-1.5 py-0.5 border border-[#ccc]">
                          v{device.firmwareVersion}
                        </span>
                      )}
                    </div>
                    <p className="font-black text-black text-sm">{device.name}</p>
                    <p className="text-xs font-mono text-[#6b6b6b]">
                      ID: {device.deviceId}
                    </p>
                    {device.lastSeenAt && (
                      <p className="text-[10px] text-[#909090] mt-0.5 font-mono">
                        Last seen: {new Date(device.lastSeenAt).toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/devices/${device.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-widest bg-[#f5c400] text-black border-2 border-black shadow-[2px_2px_0px_#000] hover:bg-[#e0b200] transition-colors"
                    >
                      <span>Manage & Telemetry</span>
                      <span>↗</span>
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="border-t-2 border-black pt-4 mt-4 flex items-center justify-between">
          <span className="text-xs text-[#6b6b6b] font-mono">
            {devices.length} device(s) total
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold uppercase tracking-widest border-2 border-black bg-white hover:bg-[#f1f1f1] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
