"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { DashboardNotFoundView } from "@/components/errors/DashboardNotFoundView";

/**
 * Nested 404 page for the (dashboard) route group.
 * Automatically wrapped by app/(dashboard)/layout.tsx with <AppShell>.
 */
export default function DashboardNotFoundPage() {
  const pathname = usePathname() || "";
  return <DashboardNotFoundView pathname={pathname} />;
}
