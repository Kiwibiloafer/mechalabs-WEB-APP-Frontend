// ─── Common Utility Types ───────────────────────────────────────────────────

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;

// Component variant pattern
export type ComponentVariant = "primary" | "secondary" | "danger" | "ghost";
export type ComponentSize = "sm" | "md" | "lg";

// Status types for devices, commands etc
export type DeviceStatus = "ONLINE" | "OFFLINE" | "UNKNOWN";
export type CommandStatus = "PENDING" | "SENT" | "SUCCESS" | "FAILED" | "TIMEOUT";

// Children prop
export interface WithChildren {
  children: React.ReactNode;
}

export interface WithClassName {
  className?: string;
}
