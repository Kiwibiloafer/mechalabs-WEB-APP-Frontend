"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { cn } from "@/utils/cn";

interface AppShellProps {
  children: React.ReactNode;
}

/**
 * AppShell — authenticated layout wrapper.
 *
 * Structure:
 * ┌──────────────┬─────────────────────────────┐
 * │   Sidebar    │         Page Content         │
 * └──────────────┴─────────────────────────────┘
 *
 * Responsive:
 * - Desktop: sidebar always visible
 * - Mobile: sidebar hidden, toggle via hamburger
 */
export function AppShell({ children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-[#f9f9f9]">
      {/* ── Mobile overlay ────────────────────────────────────────────── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-20 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Sidebar ───────────────────────────────────────────────────── */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-30 lg:relative lg:flex",
          "transition-transform duration-200",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((c) => !c)}
        />
      </div>

      {/* ── Main content area ─────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Topbar (mobile only) */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b-2 border-black bg-[#0d0d0d]">
          <span className="font-bold text-sm tracking-widest uppercase text-[#f5c400]">
            ⬡ MechaLabs
          </span>
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="text-white p-1 text-lg"
            aria-label="Toggle navigation"
          >
            ☰
          </button>
        </header>

        {/* Page content */}
        <main
          id="main-content"
          className="flex-1 overflow-y-auto p-6"
          tabIndex={-1}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
