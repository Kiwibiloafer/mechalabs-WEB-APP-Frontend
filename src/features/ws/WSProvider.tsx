"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
  type ReactNode,
} from "react";
import { wsManager, type WSConnectionStatus, type WSEvent, type WSEventType } from "@/utils/ws";
import { getAccessToken } from "@/utils/token";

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
  const connectedRef = useRef(false);

  // Connect WebSocket when provider mounts (user is authenticated at this point)
  useEffect(() => {
    if (connectedRef.current) return;
    connectedRef.current = true;

    const token = getAccessToken();
    if (token) {
      wsManager.connect(token);
    }

    wsManager.onStatusChange(setStatus);

    return () => {
      wsManager.offStatusChange(setStatus);
      // Don't disconnect on unmount — let it live across navigation.
      // Only disconnect on explicit logout (done in AuthProvider).
    };
  }, []);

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
