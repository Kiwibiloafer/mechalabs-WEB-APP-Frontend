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

// ─── Stat Card ───────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: number | string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`border-2 border-black p-5 ${
        accent ? "bg-[#f5c400] shadow-[4px_4px_0px_#000]" : "bg-white shadow-[4px_4px_0px_#000]"
      }`}
    >
      <p className="text-[10px] font-bold uppercase tracking-widest text-black opacity-60">
        {label}
      </p>
      <p className="text-4xl font-black text-black mt-1 leading-none">{value}</p>
      {sub && (
        <p className="text-xs text-[#6b6b6b] mt-1 font-mono">{sub}</p>
      )}
    </div>
  );
}

// ─── Role Badge ───────────────────────────────────────────────────────────────

function RoleBadge({ role }: { role: string }) {
  const isAdmin = role === "ADMIN";
  return (
    <span
      className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest border ${
        isAdmin
          ? "bg-[#f5c400] border-black text-black"
          : "bg-white border-[#d9d9d9] text-[#6b6b6b]"
      }`}
    >
      {role}
    </span>
  );
}

// ─── Status Pill ─────────────────────────────────────────────────────────────

function StatusPill({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest border ${
        active
          ? "bg-white border-black text-black"
          : "bg-[#f9f9f9] border-[#d9d9d9] text-[#909090]"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${active ? "bg-green-500" : "bg-[#909090]"}`}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

// ─── Users Table ─────────────────────────────────────────────────────────────

function UsersTable({
  users,
  roles,
  currentUserId,
  onToggle,
  onRoleChange,
  onViewDevices,
  onDeleteUser,
  isTogglingId,
  isRoleChangingId,
}: {
  users: AdminUser[];
  roles: AdminRole[];
  currentUserId: string;
  onToggle: (id: string) => void;
  onRoleChange: (userId: string, roleId: string) => void;
  onViewDevices: (user: AdminUser) => void;
  onDeleteUser: (user: AdminUser) => void;
  isTogglingId: string | null;
  isRoleChangingId: string | null;
}) {
  if (users.length === 0) {
    return (
      <div className="border-2 border-dashed border-[#d9d9d9] py-16 flex items-center justify-center">
        <p className="text-xs font-mono text-[#909090] uppercase tracking-widest">
          No users found
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border-2 border-black">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-black text-white">
            <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
              User
            </th>
            <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
              Role
            </th>
            <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
              Status
            </th>
            <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
              Devices
            </th>
            <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
              Last Login
            </th>
            <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
              Joined
            </th>
            <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user, i) => {
            const isSelf = user.id === currentUserId;
            const isToggling = isTogglingId === user.id;
            const isRoleChanging = isRoleChangingId === user.id;
            return (
              <tr
                key={user.id}
                className={`border-t border-[#e5e5e5] ${
                  i % 2 === 0 ? "bg-white" : "bg-[#fafafa]"
                } hover:bg-[#fffae8] transition-colors`}
              >
                <td className="px-4 py-3">
                  <div>
                    <p className="font-semibold text-black text-sm">
                      {[user.firstName, user.lastName].filter(Boolean).join(" ") || "—"}
                      {isSelf && (
                        <span className="ml-2 text-[9px] font-bold uppercase tracking-widest text-[#6b6b6b] border border-[#d9d9d9] px-1 py-0.5">
                          You
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-[#6b6b6b] font-mono">{user.email}</p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {isSelf ? (
                    <RoleBadge role={user.role.name} />
                  ) : (
                    <select
                      value={user.role.id}
                      disabled={isRoleChanging}
                      onChange={(e) => onRoleChange(user.id, e.target.value)}
                      className="text-xs border-2 border-black px-2 py-1 bg-white font-medium focus:outline-none focus:ring-2 focus:ring-[#f5c400] disabled:opacity-50 cursor-pointer"
                      aria-label={`Change role for ${user.email}`}
                    >
                      {roles.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  )}
                </td>
                <td className="px-4 py-3">
                  <StatusPill active={user.isActive} />
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => onViewDevices(user)}
                    className="inline-flex items-center gap-1 text-xs font-mono font-bold px-2 py-1 border border-black bg-white hover:bg-[#f5c400] transition-colors"
                    title="Click to view and manage this user's devices"
                  >
                    <span>◈ {user._count.devices}</span>
                    <span className="text-[9px] uppercase tracking-wider text-[#555]">view</span>
                  </button>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-[#6b6b6b] font-mono">
                    {user.lastLoginAt
                      ? new Date(user.lastLoginAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "Never"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-[#6b6b6b] font-mono">
                    {new Date(user.createdAt).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    {/* View Devices */}
                    <button
                      onClick={() => onViewDevices(user)}
                      className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1.5 border-2 border-black bg-white hover:bg-black hover:text-white transition-colors"
                    >
                      Devices
                    </button>

                    {/* Toggle Active */}
                    {!isSelf && (
                      <button
                        onClick={() => onToggle(user.id)}
                        disabled={isToggling}
                        className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1.5 border-2 transition-all disabled:opacity-50 ${
                          user.isActive
                            ? "border-[#d9d9d9] text-[#6b6b6b] hover:border-black hover:text-black hover:bg-[#f1f1f1]"
                            : "border-black text-black hover:bg-black hover:text-white"
                        }`}
                        aria-label={`${user.isActive ? "Deactivate" : "Activate"} ${user.email}`}
                      >
                        {isToggling
                          ? "..."
                          : user.isActive
                          ? "Deactivate"
                          : "Activate"}
                      </button>
                    )}

                    {/* Delete User */}
                    {!isSelf && (
                      <button
                        onClick={() => onDeleteUser(user)}
                        className="text-[10px] font-bold uppercase tracking-widest px-2 py-1.5 border-2 border-[#e63946] text-[#e63946] hover:bg-[#e63946] hover:text-white transition-colors"
                        title="Delete User"
                      >
                        Del
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── Roles Table ─────────────────────────────────────────────────────────────

function RolesTable({ roles }: { roles: AdminRole[] }) {
  return (
    <div className="overflow-x-auto border-2 border-black">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-black text-white">
            <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
              Role
            </th>
            <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
              Users
            </th>
            <th className="text-left px-4 py-3 text-[10px] font-bold uppercase tracking-widest">
              Permissions
            </th>
          </tr>
        </thead>
        <tbody>
          {roles.map((role, i) => (
            <tr
              key={role.id}
              className={`border-t border-[#e5e5e5] ${
                i % 2 === 0 ? "bg-white" : "bg-[#fafafa]"
              }`}
            >
              <td className="px-4 py-4">
                <p className="font-bold text-black uppercase tracking-wide text-xs">
                  {role.name}
                </p>
                {role.description && (
                  <p className="text-xs text-[#6b6b6b] mt-0.5">{role.description}</p>
                )}
              </td>
              <td className="px-4 py-4">
                <span className="font-mono font-bold text-black">
                  {role._count.users}
                </span>
              </td>
              <td className="px-4 py-4">
                <div className="flex flex-wrap gap-1.5">
                  {role.permissions.map(({ permission }) => (
                    <span
                      key={permission.id}
                      className="inline-block px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest bg-[#f9f9f9] border border-[#d9d9d9] text-[#6b6b6b] font-mono"
                    >
                      {permission.name}
                    </span>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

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

  // Check role: if user is not admin, show custom 403 access denied UI
  if (!authLoading && user && user.role !== "ADMIN") {
    return <NotAdminAccess userRole={user.role} />;
  }

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const res = await getAdminStatsApi();
      return res.data as AdminStats;
    },
    enabled: !!user && user.role === "ADMIN",
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: async () => {
      const res = await getAdminUsersApi({ take: 100 });
      return res.data;
    },
    enabled: (tab === "users" || tab === "overview") && !!user && user.role === "ADMIN",
  });

  const { data: devicesData, isLoading: devicesLoading } = useQuery({
    queryKey: ["admin", "devices"],
    queryFn: async () => {
      const res = await getAdminAllDevicesApi({ take: 200 });
      return res.data;
    },
    enabled: (tab === "devices" || tab === "overview") && !!user && user.role === "ADMIN",
  });

  const { data: rolesData, isLoading: rolesLoading } = useQuery({
    queryKey: ["admin", "roles"],
    queryFn: async () => {
      const res = await getAdminRolesApi();
      return res.data as AdminRole[];
    },
    enabled: (tab === "roles" || tab === "users" || isCreateModalOpen) && !!user && user.role === "ADMIN",
  });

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
              <StatCard
                label="Total Users"
                value={stats.users.total}
                sub={`${stats.users.active} active`}
                accent
              />
              <StatCard
                label="Inactive Users"
                value={stats.users.inactive}
              />
              <StatCard
                label="Total Devices"
                value={stats.devices.total}
                sub={`${stats.devices.online} online`}
                accent
              />
              <StatCard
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
