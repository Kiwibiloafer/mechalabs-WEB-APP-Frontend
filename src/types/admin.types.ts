// ─── Admin User Types ─────────────────────────────────────────────────────

export interface AdminUserRole {
  id: string;
  name: string;
}

export interface AdminUser {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
  updatedAt: string;
  role: AdminUserRole;
  _count: {
    devices: number;
  };
}

export interface AdminUsersResponse {
  users: AdminUser[];
  total: number;
}

// ─── Admin Role Types ────────────────────────────────────────────────────

export interface AdminPermission {
  permission: { id: string; name: string };
}

export interface AdminRole {
  id: string;
  name: string;
  description?: string | null;
  permissions: AdminPermission[];
  _count: { users: number };
  createdAt: string;
  updatedAt: string;
}

// ─── Admin Stats Types ───────────────────────────────────────────────────

export interface AdminStats {
  users: {
    total: number;
    active: number;
    inactive: number;
  };
  devices: {
    total: number;
    online: number;
    offline: number;
  };
}

// ─── Admin Device Types ──────────────────────────────────────────────────

export interface AdminDeviceOwner {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
}

export interface AdminDevice {
  id: string;
  deviceId: string;
  name: string;
  description?: string | null;
  firmwareVersion?: string | null;
  status: 'ONLINE' | 'OFFLINE' | 'UNKNOWN';
  lastSeenAt?: string | null;
  ownerId: string;
  owner?: AdminDeviceOwner;
  createdAt: string;
  updatedAt: string;
}

export interface AdminDevicesResponse {
  devices: AdminDevice[];
  total: number;
}

export interface CreateAdminUserPayload {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  roleId: string;
}
