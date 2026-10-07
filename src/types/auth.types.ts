// ─── Permission Types ───────────────────────────────────────────────────────

export type Permission =
  | "DEVICE_READ"
  | "DEVICE_CREATE"
  | "DEVICE_UPDATE"
  | "DEVICE_DELETE"
  | "DEVICE_CONTROL"
  | "DATASTREAM_READ"
  | "DATASTREAM_MANAGE"
  | "TELEMETRY_READ"
  | "COMMAND_READ"
  | "COMMAND_CREATE"
  | "USER_MANAGE";

// ─── User Types ─────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  permissions: Permission[];
  createdAt?: string;
  updatedAt?: string;
}

// ─── Token Types ────────────────────────────────────────────────────────────

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn?: number;
}

// ─── Auth API Payloads ──────────────────────────────────────────────────────

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  /** User must explicitly accept Terms of Service before account creation */
  agreedToTerms: boolean;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface RegisterResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken?: string;
}

// ─── Auth Context Types ─────────────────────────────────────────────────────

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  permissions: Permission[];
  login: (credentials: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: Permission) => boolean;
}
