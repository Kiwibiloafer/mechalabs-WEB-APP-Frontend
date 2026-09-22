"use client";

import { useState } from "react";
import Link from "next/link";
import type { AdminDevice } from "@/types/admin.types";

interface AdminDevicesTableProps {
  devices: AdminDevice[];
  isLoading: boolean;
}

export function AdminDevicesTable({ devices, isLoading }: AdminDevicesTableProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ONLINE" | "OFFLINE">("ALL");

  if (isLoading) {
    return (
      <div className="border-2 border-[#d9d9d9] h-64 animate-pulse bg-[#f9f9f9]" />
    );
  }

  const filtered = devices.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.deviceId.toLowerCase().includes(search.toLowerCase()) ||
      d.owner?.email.toLowerCase().includes(search.toLowerCase()) ||
      [d.owner?.firstName, d.owner?.lastName]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" || d.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Controls / Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex-1 max-w-sm">
          <input
            type="text"
            placeholder="Search by device, ID, or owner email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 text-xs border-2 border-black bg-white focus:outline-none focus:ring-2 focus:ring-[#f5c400]"
          />
        </div>
        <div className="flex items-center gap-1 border-2 border-black p-0.5 bg-white self-start">
          {(["ALL", "ONLINE", "OFFLINE"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                statusFilter === st
                  ? "bg-black text-white"
                  : "bg-white text-[#6b6b6b] hover:text-black"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="border-2 border-dashed border-[#d9d9d9] py-16 flex items-center justify-center">
          <p className="text-xs font-mono text-[#909090] uppercase tracking-widest">
            No devices match your criteria
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border-2 border-black">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-black text-white">
                <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
                  Device
                </th>
                <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
                  Owner
                </th>
                <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
                  Status
                </th>
                <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
                  Firmware
                </th>
                <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
                  Last Seen
                </th>
                <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((device, i) => {
                const isOnline = device.status === "ONLINE";
                const ownerName = [device.owner?.firstName, device.owner?.lastName]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <tr
                    key={device.id}
                    className={`border-t border-[#e5e5e5] ${
                      i % 2 === 0 ? "bg-white" : "bg-[#fafafa]"
                    } hover:bg-[#fffae8] transition-colors`}
                  >
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-bold text-black text-sm">{device.name}</p>
                        <p className="text-xs text-[#6b6b6b] font-mono">
                          {device.deviceId}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        {ownerName && (
                          <p className="font-medium text-black text-xs">{ownerName}</p>
                        )}
                        <p className="text-xs text-[#6b6b6b] font-mono">
                          {device.owner?.email ?? "—"}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest border ${
                          isOnline
                            ? "bg-white border-black text-black"
                            : "bg-[#f9f9f9] border-[#d9d9d9] text-[#909090]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isOnline ? "bg-[#2dc653]" : "bg-[#909090]"
                          }`}
                        />
                        {device.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono text-[#6b6b6b]">
                        {device.firmwareVersion ? `v${device.firmwareVersion}` : "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-[#6b6b6b] font-mono">
                        {device.lastSeenAt
                          ? new Date(device.lastSeenAt).toLocaleString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "Never"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/devices/${device.id}`}
                        className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 border-2 border-black bg-white hover:bg-[#f5c400] transition-colors"
                      >
                        <span>Manage</span>
                        <span>↗</span>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
