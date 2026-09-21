"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Modal confirmation dialog — Neo-Brutalism styled.
 * Uses a backdrop overlay with a centered Card.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  // Close on Escape key
  React.useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70"
        onClick={onCancel}
        aria-hidden="true"
      />

      {/* Dialog */}
      <div className="relative z-10 w-full max-w-sm mx-4">
        <Card shadow="xl" padding="lg">
          {/* Header stripe */}
          <div className="mb-1">
            <div
              className={`inline-block px-2 py-0.5 mb-3 ${
                variant === "danger" ? "bg-[#e63946]" : "bg-[#f5c400]"
              }`}
            >
              <span
                className={`text-[10px] font-bold uppercase tracking-widest ${
                  variant === "danger" ? "text-white" : "text-black"
                }`}
              >
                {variant === "danger" ? "Destructive Action" : "Confirm"}
              </span>
            </div>
          </div>

          <h2
            id="confirm-dialog-title"
            className="text-lg font-bold text-black tracking-tight"
          >
            {title}
          </h2>

          {description && (
            <p className="text-sm text-[#6b6b6b] mt-2">{description}</p>
          )}

          <div className="flex gap-3 mt-6">
            <Button
              variant="secondary"
              size="md"
              onClick={onCancel}
              disabled={loading}
              className="flex-1"
            >
              {cancelLabel}
            </Button>
            <Button
              variant={variant}
              size="md"
              onClick={onConfirm}
              loading={loading}
              className="flex-1"
            >
              {confirmLabel}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
