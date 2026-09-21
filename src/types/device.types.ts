// ─── Device Types ────────────────────────────────────────────────────────────

export type DeviceStatus = "ONLINE" | "OFFLINE" | "UNKNOWN";

export interface Device {
  id: string;
  deviceId: string;
  name: string;
  description?: string | null;
  firmwareVersion?: string | null;
  status: DeviceStatus;
  lastSeenAt?: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeviceCredentials {
  deviceId: string;
  deviceSecret: string;
}

export interface CreateDeviceResponse {
  device: Device;
  credentials: DeviceCredentials;
}

export interface DeviceListResponse {
  devices: Device[];
  total: number;
}

// ─── Device Form Types ───────────────────────────────────────────────────────

export interface CreateDevicePayload {
  deviceId?: string;
  name: string;
  description?: string;
  firmwareVersion?: string;
}

export interface UpdateDevicePayload {
  name?: string;
  description?: string;
  firmwareVersion?: string;
}

// ─── Datastream Types ────────────────────────────────────────────────────────

export type DataType = "DOUBLE" | "INTEGER" | "BOOLEAN" | "STRING";
export type DatastreamCategory = "SENSOR" | "ACTUATOR" | "CUSTOM";
export type DatastreamDirection = "READ" | "WRITE" | "READ_WRITE";

export interface Datastream {
  id: string;
  key: string;
  name: string;
  dataType: DataType;
  unit?: string | null;
  category: DatastreamCategory;
  direction: DatastreamDirection;
  minValue?: number | null;
  maxValue?: number | null;
  isActive: boolean;
  deviceId: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Datastream Form Types ───────────────────────────────────────────────────

export interface CreateDatastreamPayload {
  key: string;
  name: string;
  dataType: DataType;
  unit?: string;
  category?: DatastreamCategory;
  direction?: DatastreamDirection;
  minValue?: number | null;
  maxValue?: number | null;
}

export interface UpdateDatastreamPayload {
  name?: string;
  unit?: string | null;
  category?: DatastreamCategory;
  direction?: DatastreamDirection;
  minValue?: number | null;
  maxValue?: number | null;
  isActive?: boolean;
}
