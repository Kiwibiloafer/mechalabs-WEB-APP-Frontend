import type { AdminUser, AdminRole } from "@/types/admin.types";
import { RoleBadge, StatusPill } from "./AdminBadges";

interface UsersTableProps {
  users: AdminUser[];
  roles: AdminRole[];
  currentUserId: string;
  onToggle: (id: string) => void;
  onRoleChange: (userId: string, roleId: string) => void;
  onViewDevices: (user: AdminUser) => void;
  onDeleteUser: (user: AdminUser) => void;
  isTogglingId: string | null;
  isRoleChangingId: string | null;
}

export function UsersTable({
  users,
  roles,
  currentUserId,
  onToggle,
  onRoleChange,
  onViewDevices,
  onDeleteUser,
  isTogglingId,
  isRoleChangingId,
}: UsersTableProps) {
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
