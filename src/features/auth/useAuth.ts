"use client";

import { useContext } from "react";
import { AuthContext } from "@/features/auth/AuthProvider";
import type { AuthContextValue } from "@/types/auth.types";

/**
 * Hook to access authentication state and actions.
 *
 * Must be used inside an <AuthProvider> component tree.
 * Throws a descriptive error if called outside of AuthProvider.
 */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error(
      "[useAuth] Must be used within an <AuthProvider>. " +
        "Ensure <AuthProvider> wraps your component tree in AppProviders."
    );
  }

  return ctx;
}
