"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { wsManager, type WSConnectionStatus, type WSEvent, type WSEventType } from "@/utils/ws";
import { getAccessToken } from "@/utils/token";
import { useAuth } from "@/features/auth/useAuth";

// ─── Context ─────────────────────────────────────────────────────────────────

interface WSContextValue {
  status: WSConnectionStatus;
  subscribe: (deviceId: string) => void;
  unsubscribe: (deviceId: string) => void;
  on: (type: WSEventType, handler: (e: WSEvent) => void) => void;
  off: (type: WSEventType, handler: (e: WSEvent) => void) => void;
}

const WSContext = createContext<WSContextValue | null>(null);

// ─── Provider ────────────────────────────────────────────────────────────────

export function WSProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<WSConnectionStatus>(
    wsManager.getStatus()
  );

  // Watch authentication state from AuthProvider.
  // This fixes the race condition where WSProvider mounted before AuthProvider
  // finished restoring the session (getMeApi is async), so getAccessToken()
  // returned null and wsManager.connect() was never called.
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    // Register status listener once on mount
    wsManager.onStatusChange(setStatus);
    return () => {
      wsManager.offStatusChange(setStatus);
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      // Auth session is fully restored — token is now available in memory
      const token = getAccessToken();
      if (token) {
        wsManager.connect(token);
      }
    } else {
      // User logged out — close WebSocket
      wsManager.disconnect();
    }
  }, [isAuthenticated]);

  const subscribe = useCallback((deviceId: string) => {
    wsManager.subscribe(deviceId);
  }, []);

  const unsubscribe = useCallback((deviceId: string) => {
    wsManager.unsubscribe(deviceId);
  }, []);

  const on = useCallback((type: WSEventType, handler: (e: WSEvent) => void) => {
    wsManager.on(type, handler);
  }, []);

  const off = useCallback((type: WSEventType, handler: (e: WSEvent) => void) => {
    wsManager.off(type, handler);
  }, []);

  return (
    <WSContext.Provider value={{ status, subscribe, unsubscribe, on, off }}>
      {children}
    </WSContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useWS(): WSContextValue {
  const ctx = useContext(WSContext);
  if (!ctx) throw new Error("useWS must be used inside WSProvider");
  return ctx;
}

/**
 * Subscribe to a specific device's real-time events.
 * Automatically subscribes on mount, unsubscribes on unmount.
 */
export function useDeviceWS(
  deviceId: string | undefined,
  handlers: Partial<Record<WSEventType, (e: WSEvent) => void>>
) {
  const { subscribe, unsubscribe, on, off } = useWS();

  useEffect(() => {
    if (!deviceId) return;

    subscribe(deviceId);

    const entries = Object.entries(handlers) as [
      WSEventType,
      (e: WSEvent) => void
    ][];

    entries.forEach(([type, handler]) => on(type, handler));

    return () => {
      unsubscribe(deviceId);
      entries.forEach(([type, handler]) => off(type, handler));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceId]);
}
