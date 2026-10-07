"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAdminStatsApi,
  getAdminUsersApi,
  getAdminRolesApi,
  getAdminAllDevicesApi,
  updateUserRoleApi,
  toggleUserActiveApi,
} from "@/api/admin.api";
import type { AdminUser, AdminRole, AdminStats, AdminDevice } from "@/types/admin.types";
import { useAuth } from "@/features/auth/useAuth";
import { NotAdminAccess } from "@/components/admin/NotAdminAccess";
import { CreateUserModal } from "@/components/admin/CreateUserModal";
import { DeleteUserModal } from "@/components/admin/DeleteUserModal";
import { UserDevicesModal } from "@/components/admin/UserDevicesModal";
import { AdminDevicesTable } from "@/components/admin/AdminDevicesTable";
import { AdminStatCard } from "@/components/admin/AdminStatCard";
import { UsersTable } from "@/components/admin/UsersTable";
import { RolesTable } from "@/components/admin/RolesTable";

type Tab = "overview" | "users" | "devices" | "roles";

export default function AdminPage() {
  const { user, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<Tab>("overview");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [roleChangingId, setRoleChangingId] = useState<string | null>(null);

  // User management modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState<AdminUser | null>(null);
  const [deviceUser, setDeviceUser] = useState<AdminUser | null>(null);
  const [userSearch, setUserSearch] = useState("");

  const isAdmin = !authLoading && !!user && user.role === "ADMIN";

  // ── Queries (Always called unconditionally to satisfy Rules of Hooks) ────
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const res = await getAdminStatsApi();
      return res.data as AdminStats;
    },
    enabled: isAdmin,
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: async () => {
      const res = await getAdminUsersApi({ take: 100 });
      return res.data;
    },
    enabled: isAdmin && (tab === "users" || tab === "overview"),
  });

  const { data: devicesData, isLoading: devicesLoading } = useQuery({
    queryKey: ["admin", "devices"],
    queryFn: async () => {
      const res = await getAdminAllDevicesApi({ take: 200 });
      return res.data;
    },
    enabled: isAdmin && (tab === "devices" || tab === "overview"),
  });

  // Roles needed across overview, users, roles, and modals
  const { data: rolesData, isLoading: rolesLoading } = useQuery({
    queryKey: ["admin", "roles"],
    queryFn: async () => {
      const res = await getAdminRolesApi();
      return res.data as AdminRole[];
    },
    enabled: isAdmin,
  });

  // ── Mutations ─────────────────────────────────────────────────────────────
  const toggleMutation = useMutation({
    mutationFn: async (userId: string) => {
      setTogglingId(userId);
      const res = await toggleUserActiveApi(userId);
      if (!res.success) throw new Error(res.error?.message ?? "Failed");
      return res.data;
    },
    onSettled: () => {
      setTogglingId(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });

  const roleMutation = useMutation({
    mutationFn: async ({ userId, roleId }: { userId: string; roleId: string }) => {
      setRoleChangingId(userId);
      const res = await updateUserRoleApi(userId, roleId);
      if (!res.success) throw new Error(res.error?.message ?? "Failed");
      return res.data;
    },
    onSettled: () => {
      setRoleChangingId(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });

  // ── Access guard: Placed AFTER all hooks are defined (fixes B1) ───────────
  if (!authLoading && user && user.role !== "ADMIN") {
    return <NotAdminAccess userRole={user.role} />;
  }

  const tabs: { id: Tab; label: string; badge?: number }[] = [
    { id: "overview", label: "Overview" },
    { id: "users", label: "Users", badge: usersData?.total },
    { id: "devices", label: "Devices", badge: devicesData?.total },
    { id: "roles", label: "Roles & Permissions" },
  ];

  const stats = statsData;
  const rawUsers = usersData?.users ?? [];
  const roles = rolesData ?? [];
  const devices = (devicesData?.devices ?? []) as AdminDevice[];

  // Filtered users for Users tab
  const filteredUsers = rawUsers.filter((u) => {
    const q = userSearch.toLowerCase();
    return (
      u.email.toLowerCase().includes(q) ||
      [u.firstName, u.lastName].filter(Boolean).join(" ").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-black">
              Admin Panel
            </span>
          </div>
          <h1 className="text-3xl font-bold text-black tracking-tight leading-none">
            Platform Management
          </h1>
          <p className="text-sm text-[#6b6b6b] mt-1">
            User management, global devices, roles, and platform statistics.
          </p>
        </div>

        {tab === "users" && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="self-start sm:self-auto px-4 py-2.5 text-xs font-bold uppercase tracking-widest border-2 border-black bg-[#f5c400] text-black shadow-[3px_3px_0px_#000] hover:bg-[#e0b200] transition-colors"
          >
            + Create User
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b-2 border-black overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-5 py-2.5 text-xs font-bold uppercase tracking-widest border-2 border-b-0 transition-colors -mb-0.5 whitespace-nowrap flex items-center gap-2 ${
              tab === t.id
                ? "bg-black text-white border-black"
                : "bg-white text-[#6b6b6b] border-[#d9d9d9] hover:border-black hover:text-black"
            }`}
            id={`admin-tab-${t.id}`}
          >
            <span>{t.label}</span>
            {t.badge !== undefined && (
              <span
                className={`text-[9px] px-1.5 py-0.2 font-mono font-bold ${
                  tab === t.id ? "bg-[#f5c400] text-black" : "bg-[#f1f1f1] text-[#6b6b6b]"
                }`}
              >
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Overview Tab ── */}
      {tab === "overview" && (
        <div className="space-y-8">
          {/* Stats Grid */}
          {statsLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="border-2 border-[#d9d9d9] p-5 h-24 bg-[#f9f9f9] animate-pulse"
                />
              ))}
            </div>
          ) : stats ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <AdminStatCard
                label="Total Users"
                value={stats.users.total}
                sub={`${stats.users.active} active`}
                accent
              />
              <AdminStatCard
                label="Inactive Users"
                value={stats.users.inactive}
              />
              <AdminStatCard
                label="Total Devices"
                value={stats.devices.total}
                sub={`${stats.devices.online} online`}
                accent
              />
              <AdminStatCard
                label="Offline Devices"
                value={stats.devices.offline}
              />
            </div>
          ) : null}

          {/* Quick links & recent users */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Users preview */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-bold uppercase tracking-widest text-black">
                  Recent Users
                </h2>
                <button
                  onClick={() => setTab("users")}
                  className="text-[10px] font-bold uppercase tracking-widest text-black underline hover:text-[#6b6b6b]"
                >
                  View all →
                </button>
              </div>
              {usersLoading ? (
                <div className="border-2 border-[#d9d9d9] h-40 animate-pulse bg-[#f9f9f9]" />
              ) : (
                <UsersTable
                  users={rawUsers.slice(0, 5)}
                  roles={roles}
                  currentUserId={user?.id ?? ""}
                  onToggle={(id) => toggleMutation.mutate(id)}
                  onRoleChange={(userId, roleId) =>
                    roleMutation.mutate({ userId, roleId })
                  }
                  onViewDevices={(u) => setDeviceUser(u)}
                  onDeleteUser={(u) => setDeletingUser(u)}
                  isTogglingId={togglingId}
                  isRoleChangingId={roleChangingId}
                />
              )}
            </div>

            {/* Recent Devices preview */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-bold uppercase tracking-widest text-black">
                  Global Devices Preview
                </h2>
                <button
                  onClick={() => setTab("devices")}
                  className="text-[10px] font-bold uppercase tracking-widest text-black underline hover:text-[#6b6b6b]"
                >
                  View all ({devices.length}) →
                </button>
              </div>
              {devicesLoading ? (
                <div className="border-2 border-[#d9d9d9] h-40 animate-pulse bg-[#f9f9f9]" />
              ) : (
                <AdminDevicesTable
                  devices={devices.slice(0, 5)}
                  isLoading={devicesLoading}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Users Tab ── */}
      {tab === "users" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="text"
              placeholder="Search user by name or email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="max-w-sm px-3 py-2 text-xs border-2 border-black bg-white focus:outline-none focus:ring-2 focus:ring-[#f5c400]"
            />
            <p className="text-xs text-[#6b6b6b] font-mono">
              {usersLoading ? "Loading…" : `${filteredUsers.length} of ${usersData?.total ?? 0} users`}
            </p>
          </div>

          {usersLoading ? (
            <div className="border-2 border-[#d9d9d9] h-64 animate-pulse bg-[#f9f9f9]" />
          ) : (
            <UsersTable
              users={filteredUsers}
              roles={roles}
              currentUserId={user?.id ?? ""}
              onToggle={(id) => toggleMutation.mutate(id)}
              onRoleChange={(userId, roleId) =>
                roleMutation.mutate({ userId, roleId })
              }
              onViewDevices={(u) => setDeviceUser(u)}
              onDeleteUser={(u) => setDeletingUser(u)}
              isTogglingId={togglingId}
              isRoleChangingId={roleChangingId}
            />
          )}
        </div>
      )}

      {/* ── Devices Tab ── */}
      {tab === "devices" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#6b6b6b] font-mono">
              {devicesLoading
                ? "Loading devices…"
                : `${devices.length} total registered platform devices`}
            </p>
          </div>

          <AdminDevicesTable
            devices={devices}
            isLoading={devicesLoading}
          />
        </div>
      )}

      {/* ── Roles Tab ── */}
      {tab === "roles" && (
        <div className="space-y-4">
          <p className="text-xs text-[#6b6b6b]">
            {rolesLoading ? "Loading…" : `${roles.length} roles configured`}
          </p>
          {rolesLoading ? (
            <div className="border-2 border-[#d9d9d9] h-64 animate-pulse bg-[#f9f9f9]" />
          ) : (
            <RolesTable roles={roles} />
          )}
        </div>
      )}

      {/* ── Modals ── */}
      <CreateUserModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        roles={roles}
      />

      <DeleteUserModal
        isOpen={!!deletingUser}
        onClose={() => setDeletingUser(null)}
        user={deletingUser}
      />

      <UserDevicesModal
        isOpen={!!deviceUser}
        onClose={() => setDeviceUser(null)}
        user={deviceUser}
      />
    </div>
  );
}
