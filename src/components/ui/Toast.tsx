"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface Toast {
  id: string;
  message: string;
  variant: ToastVariant;
  duration?: number;
}

interface ToastContextValue {
  toast: (message: string, variant?: ToastVariant, duration?: number) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  warning: (message: string) => void;
  info: (message: string) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

// ─── Single Toast Item ────────────────────────────────────────────────────────

const VARIANT_STYLES: Record<ToastVariant, { bar: string; icon: string; bg: string }> = {
  success: { bar: "bg-[#2dc653]", icon: "✓", bg: "border-l-[#2dc653]" },
  error:   { bar: "bg-[#e63946]", icon: "⚠", bg: "border-l-[#e63946]" },
  warning: { bar: "bg-[#f5c400]", icon: "⚡", bg: "border-l-[#f5c400]" },
  info:    { bar: "bg-[#1d70b8]", icon: "ℹ", bg: "border-l-[#1d70b8]" },
};

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: (id: string) => void;
}) {
  const { bar, icon, bg } = VARIANT_STYLES[toast.variant];
  const [visible, setVisible] = useState(false);

  // Entry animation
  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  return (
    <div
      className={`
        flex items-start gap-3 bg-white border-2 border-black border-l-4 ${bg}
        shadow-[4px_4px_0px_#000] pr-4 py-3 pl-3 max-w-sm w-full
        transition-all duration-200
        ${visible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-full"}
      `}
      role="alert"
      aria-live="assertive"
    >
      {/* Color bar */}
      <div className={`w-1 self-stretch ${bar} rounded-none flex-shrink-0 -ml-3`} />

      {/* Icon */}
      <span className="text-base flex-shrink-0 mt-0.5">{icon}</span>

      {/* Message */}
      <p className="text-xs font-bold text-black flex-1 leading-snug pr-2">
        {toast.message}
      </p>

      {/* Dismiss */}
      <button
        onClick={() => onDismiss(toast.id)}
        className="text-[#6b6b6b] hover:text-black text-sm font-bold transition-colors flex-shrink-0"
        aria-label="Dismiss notification"
      >
        ✕
      </button>
    </div>
  );
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, variant: ToastVariant = "info", duration = 4000) => {
      const id = `${Date.now()}-${Math.random()}`;
      const item: Toast = { id, message, variant, duration };
      setToasts((prev) => [...prev.slice(-4), item]); // max 5 toasts
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
    },
    [dismiss]
  );

  const success = useCallback((msg: string) => toast(msg, "success"), [toast]);
  const error   = useCallback((msg: string) => toast(msg, "error", 6000), [toast]);
  const warning = useCallback((msg: string) => toast(msg, "warning"), [toast]);
  const info    = useCallback((msg: string) => toast(msg, "info"), [toast]);

  return (
    <ToastContext.Provider value={{ toast, success, error, warning, info, dismiss }}>
      {children}

      {/* Toast container — fixed to top-right */}
      <div
        className="fixed top-4 right-4 z-[100] flex flex-col gap-3 pointer-events-none"
        aria-label="Notifications"
      >
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} onDismiss={dismiss} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}
