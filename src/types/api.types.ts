// ─── Global API Response Types ─────────────────────────────────────────────

export interface ApiError {
  code: string;
  message: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiError;
}

export interface PaginatedData<T> {
  items: T[];
  total: number;
  skip: number;
  take: number;
}

export interface PaginatedResponse<T> extends ApiResponse<PaginatedData<T>> {}

// ─── API Client Request Options ────────────────────────────────────────────

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
  skipAuth?: boolean;
  timeout?: number;
}
