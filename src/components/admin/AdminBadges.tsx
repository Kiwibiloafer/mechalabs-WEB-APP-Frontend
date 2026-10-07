export function RoleBadge({ role }: { role: string }) {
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

export function StatusPill({ active }: { active: boolean }) {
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
