// ─── Telemetry Types ────────────────────────────────────────────────────────

export interface TelemetryPoint {
  time: string;           // ISO timestamp from InfluxDB
  datastream: string;     // datastream key
  value: number | string | boolean;
  deviceId: string;
}

export interface TelemetryResult {
  points: TelemetryPoint[];
  total?: number;
}

export interface TelemetryQueryParams {
  datastream?: string;
  from?: string;         // ISO date string
  to?: string;           // ISO date string
  limit?: number;
}

// ─── Command Types ───────────────────────────────────────────────────────────

export type CommandStatus = "PENDING" | "SENT" | "SUCCESS" | "FAILED" | "TIMEOUT";

export interface Command {
  id: string;
  deviceId: string;        // internal device UUID
  datastreamId: string;
  value: string;           // stored as string in DB
  status: CommandStatus;
  createdAt: string;
  sentAt?: string | null;
  ackedAt?: string | null;
  // included via join
  datastream?: {
    key: string;
    name: string;
  };
}

export interface CommandListResponse {
  commands: Command[];
  total: number;
}

export interface CreateCommandPayload {
  datastream: string;    // datastream key
  value: string | number | boolean;
}
