import * as React from "react";
import { cn } from "@/utils/cn";
import type { DeviceStatus, CommandStatus } from "@/types/common.types";

type BadgeVariant =
  | "default"
  | "online"
  | "offline"
  | "unknown"
  | "pending"
  | "success"
  | "error"
  | "warning"
  | "info";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  default:  "bg-[#ececec] text-black border-black",
  online:   "bg-[#2dc653] text-black border-black",
  offline:  "bg-[#e63946] text-white border-black",
  unknown:  "bg-[#909090] text-white border-black",
  pending:  "bg-[#f5c400] text-black border-black",
  success:  "bg-[#2dc653] text-black border-black",
  error:    "bg-[#e63946] text-white border-black",
  warning:  "bg-[#f5c400] text-black border-black",
  info:     "bg-[#1d70b8] text-white border-black",
};

export function Badge({
  variant = "default",
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5",
        "text-[10px] font-bold uppercase tracking-widest",
        "border-2",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            "inline-block w-1.5 h-1.5 rounded-full",
            variant === "offline" || variant === "error"
              ? "bg-white"
              : "bg-black"
          )}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}

// ─── Convenience wrappers ────────────────────────────────────────────────────

export function DeviceStatusBadge({
  status,
}: {
  status: DeviceStatus;
}) {
  const map: Record<DeviceStatus, BadgeVariant> = {
    ONLINE: "online",
    OFFLINE: "offline",
    UNKNOWN: "unknown",
  };
  return (
    <Badge variant={map[status]} dot>
      {status}
    </Badge>
  );
}

export function CommandStatusBadge({
  status,
}: {
  status: CommandStatus;
}) {
  const map: Record<CommandStatus, BadgeVariant> = {
    PENDING: "pending",
    SENT: "info",
    SUCCESS: "success",
    FAILED: "error",
    TIMEOUT: "warning",
  };
  return <Badge variant={map[status]}>{status}</Badge>;
}
