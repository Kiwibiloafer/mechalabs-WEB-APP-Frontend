"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/useAuth";
import { useWS } from "@/features/ws/WSProvider";
import { useToast } from "@/components/ui/Toast";
import { wsManager } from "@/utils/ws";
import { cn } from "@/utils/cn";

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: "▣",
  },
  {
    href: "/devices",
    label: "Devices",
    icon: "◈",
  },
  {
    href: "/monitoring",
    label: "Monitoring",
    icon: "◉",
  },
  {
    href: "/settings",
    label: "Settings",
    icon: "◎",
  },
  {
    href: "/help",
    label: "Help",
    icon: "◇",
  },
];

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export function Sidebar({ collapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { status: wsStatus } = useWS();
  const { info } = useToast();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  async function handleLogout() {
    wsManager.disconnect();
    await logout();
    info("Session ended");
  }

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-[#0d0d0d] text-white",
        "border-r-2 border-black",
        "transition-all duration-200",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* ── Logo / Brand ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-between border-b-2 border-[#2d2d2d] px-4 py-4">
        {!collapsed && (
          <span className="font-bold text-sm tracking-widest uppercase text-[#f5c400]">
            ⬡ MechaLabs
          </span>
        )}
        {collapsed && (
          <span className="font-bold text-[#f5c400] text-lg mx-auto">⬡</span>
        )}
        <button
          onClick={onToggle}
          className="text-[#909090] hover:text-white transition-colors ml-auto p-1"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? "▶" : "◀"}
        </button>
      </div>

      {/* ── Navigation ────────────────────────────────────────────────── */}
      <nav className="flex-1 py-4 overflow-y-auto" aria-label="Main navigation">
        <ul className="space-y-0.5">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "relative flex items-center gap-3 px-4 py-3",
                  "text-xs font-bold uppercase tracking-widest",
                  "transition-all duration-100",
                  "hover:bg-[#1a1a1a] hover:text-[#f5c400]",
                  isActive(item.href)
                    ? "bg-[#1a1a1a] text-[#f5c400] border-l-4 border-[#f5c400]"
                    : "text-[#b8b8b8] border-l-4 border-transparent"
                )}
                aria-current={isActive(item.href) ? "page" : undefined}
              >
                <span className="text-base flex-shrink-0" aria-hidden="true">
                  {item.icon}
                </span>
                {!collapsed && <span>{item.label}</span>}
                {/* WS live dot on Monitoring */}
                {item.href === "/monitoring" && wsStatus === "connected" && !collapsed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#2dc653] animate-ping" />
                )}
              </Link>
            </li>
          ))}

          {/* ── Admin Section (Admin Only) ────────────────────────── */}
          {user?.role === "ADMIN" && (
            <>
              <li className="pt-3 pb-1 px-4">
                <div className="border-t border-[#222] my-1" />
                {!collapsed && (
                  <span className="text-[9px] font-bold uppercase tracking-widest text-[#555]">
                    System
                  </span>
                )}
              </li>
              <li>
                <Link
                  href="/admin"
                  className={cn(
                    "relative flex items-center gap-3 px-4 py-3",
                    "text-xs font-bold uppercase tracking-widest",
                    "transition-all duration-100",
                    "hover:bg-[#1a1a1a] hover:text-[#f5c400]",
                    isActive("/admin")
                      ? "bg-[#1a1a1a] text-[#f5c400] border-l-4 border-[#f5c400]"
                      : "text-[#b8b8b8] border-l-4 border-transparent"
                  )}
                  aria-current={isActive("/admin") ? "page" : undefined}
                >
                  <span className="text-base flex-shrink-0 text-[#f5c400]" aria-hidden="true">
                    ⚡
                  </span>
                  {!collapsed && <span>Admin</span>}
                </Link>
              </li>
            </>
          )}
        </ul>
      </nav>

      {/* ── User & Logout ─────────────────────────────────────────────── */}
      <div className="border-t-2 border-[#2d2d2d] mt-auto">
        {/* User info */}
        {user && !collapsed && (
          <div className="px-4 py-3 border-b border-[#2d2d2d]">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
              Logged in as
            </p>
            <p className="text-xs font-bold text-white truncate mt-0.5">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-[10px] text-[#6b6b6b] truncate">{user.email}</p>
            <span className="inline-block mt-1 text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 bg-[#f5c400] text-black">
              {typeof user.role === "string" ? user.role : (user.role as { name?: string })?.name ?? "USER"}
            </span>
          </div>
        )}

        {/* Logout button */}
        <button
          onClick={handleLogout}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3",
            "text-xs font-bold uppercase tracking-widest",
            "text-[#909090] hover:text-[#e63946] hover:bg-[#1a1a1a]",
            "transition-all duration-100",
            "border-l-4 border-transparent"
          )}
        >
          <span className="text-base flex-shrink-0" aria-hidden="true">
            ✕
          </span>
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
