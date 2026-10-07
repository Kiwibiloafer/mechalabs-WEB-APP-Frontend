import type { AdminRole } from "@/types/admin.types";

export function RolesTable({ roles }: { roles: AdminRole[] }) {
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
