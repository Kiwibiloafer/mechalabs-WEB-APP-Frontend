"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/useAuth";
import { LoadingState } from "@/components/ui/States";

interface ProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

/**
 * Guards a page/route — redirects to /login if the user is not authenticated.
 *
 * Shows a full-screen loader while the initial session check is running.
 * Once resolved:
 *   - authenticated → renders children
 *   - unauthenticated → redirects to `redirectTo` (default: /login)
 */
export function ProtectedRoute({
  children,
  redirectTo = "/login",
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [isAuthenticated, isLoading, redirectTo, router]);

  if (isLoading) {
    return <LoadingState message="Checking session..." fullScreen />;
  }

  if (!isAuthenticated) {
    // Render nothing while redirect is in progress
    return null;
  }

  return <>{children}</>;
}
