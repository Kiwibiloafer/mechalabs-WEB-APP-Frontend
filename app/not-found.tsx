"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/useAuth";
import { AppShell } from "@/components/layout/AppShell";
import { PublicNotFoundView } from "@/components/errors/PublicNotFoundView";
import { DashboardNotFoundView } from "@/components/errors/DashboardNotFoundView";

/**
 * Root 404 page handler for all unmatched application routes.
 *
 * If the user is authenticated and navigating within the dashboard
 * (or hits an unknown dashboard route), render within <AppShell> so the
 * dashboard layout (sidebar, topbar) remains intact.
 *
 * Otherwise (unauthenticated or public routes), render the full-screen
 * cyberpunk/industrial public 404 page with LandingNav and LandingFooter.
 */
export default function RootNotFoundPage() {
  const pathname = usePathname() || "";
  const { isAuthenticated, isLoading } = useAuth();

  // Brief clean loader while auth tokens are restored on initial client render
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#080808] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-4 border-[#222] border-t-[#f5c400] animate-spin" />
        <span className="text-xs font-mono uppercase tracking-widest text-[#777]">
          Resolving route coordinates...
        </span>
      </div>
    );
  }

  const isDashboardRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/devices") ||
    pathname.startsWith("/monitoring") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/help");

  const isExplicitPublicRoute =
    pathname === "/" ||
    pathname.startsWith("/docs") ||
    pathname.startsWith("/terms") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register");

  // Show inside AppShell if logged in and on a dashboard path (or unspecified path while authenticated)
  const renderInDashboard = isAuthenticated && (isDashboardRoute || !isExplicitPublicRoute);

  if (renderInDashboard) {
    return (
      <AppShell>
        <DashboardNotFoundView pathname={pathname} />
      </AppShell>
    );
  }

  return <PublicNotFoundView pathname={pathname} />;
}
