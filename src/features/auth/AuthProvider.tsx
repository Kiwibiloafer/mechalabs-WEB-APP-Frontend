"use client";

import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  AuthContextValue,
  LoginPayload,
  Permission,
  RegisterPayload,
  User,
} from "@/types/auth.types";
import {
  loginApi,
  registerApi,
  getMeApi,
  logoutApi,
} from "@/api/auth.api";
import {
  setAccessToken,
  setRefreshToken,
  clearAllTokens,
  hasTokens,
} from "@/utils/token";
import { LoadingState } from "@/components/ui/States";

// ─── Context ─────────────────────────────────────────────────────────────────

export const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const initializedRef = useRef(false);

  // ── Restore session on mount ──────────────────────────────────────────────
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    if (!hasTokens()) {
      // No refresh token stored — user is logged out
      setIsLoading(false);
      return;
    }

    // We have a refresh token → try to fetch current user.
    // The API client will auto-refresh the access token if needed.
    getMeApi()
      .then((res) => {
        if (res.success && res.data) {
          setUser(res.data);
        } else {
          // Session invalid — clear everything
          clearAllTokens();
        }
      })
      .catch(() => {
        clearAllTokens();
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  // ── Listen for auth:unauthorized events from the API client ───────────────
  useEffect(() => {
    function handleUnauthorized() {
      setUser(null);
      clearAllTokens();
    }

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, []);

  // ── Login ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (credentials: LoginPayload): Promise<void> => {
    const res = await loginApi(credentials);

    if (!res.success || !res.data) {
      throw new Error(
        res.error?.message ?? "Login failed. Please try again."
      );
    }

    const { accessToken, refreshToken } = res.data;
    setAccessToken(accessToken);
    setRefreshToken(refreshToken);

    // Fetch full user profile (includes permissions array) immediately
    const meRes = await getMeApi();
    if (meRes.success && meRes.data) {
      setUser(meRes.data);
    } else {
      // Fallback: use login response data with empty permissions
      setUser({ ...res.data.user, permissions: res.data.user.permissions ?? [] });
    }
  }, []);

  // ── Register ──────────────────────────────────────────────────────────────
  const register = useCallback(async (payload: RegisterPayload): Promise<void> => {
    const res = await registerApi(payload);

    if (!res.success || !res.data) {
      throw new Error(
        res.error?.message ?? "Registration failed. Please try again."
      );
    }

    const { accessToken, refreshToken } = res.data;
    setAccessToken(accessToken);
    setRefreshToken(refreshToken);

    // Fetch full user profile (includes permissions array) immediately
    const meRes = await getMeApi();
    if (meRes.success && meRes.data) {
      setUser(meRes.data);
    } else {
      // Fallback: use register response data with empty permissions
      setUser({ ...res.data.user, permissions: res.data.user.permissions ?? [] });
    }
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutApi();
    } catch {
      // Best-effort: clear client state even if server call fails
    } finally {
      clearAllTokens();
      setUser(null);
    }
  }, []);

  // ── Permission check ──────────────────────────────────────────────────────
  const hasPermission = useCallback(
    (permission: Permission): boolean => {
      return (user?.permissions ?? []).includes(permission);
    },
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      permissions: user?.permissions ?? [],
      login,
      register,
      logout,
      hasPermission,
    }),
    [user, isLoading, login, register, logout, hasPermission]
  );

  // Show a blocking loader during the initial session check
  if (isLoading) {
    return (
      <LoadingState
        message="Initializing session..."
        fullScreen
      />
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
