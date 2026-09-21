/**
 * Centralized fetch-based API client for MechaLabs.
 *
 * Responsibilities:
 * - Base URL injection from env
 * - Authorization header injection
 * - JSON serialization / deserialization
 * - Unified error normalization to ApiError
 * - 401 interception → token refresh → single retry
 * - Refresh loop protection
 * - Request timeout via AbortController
 */

import type { ApiResponse, RequestOptions } from "@/types/api.types";
import {
  getAccessToken,
  setAccessToken,
  setRefreshToken,
  clearAllTokens,
  getRefreshToken,
} from "@/utils/token";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api/v1";

const DEFAULT_TIMEOUT_MS = 15_000;

// ─── Internal state ─────────────────────────────────────────────────────────

/** Prevents concurrent refresh races */
let _isRefreshing = false;
let _refreshPromise: Promise<string | null> | null = null;

// ─── Helpers ────────────────────────────────────────────────────────────────

function buildUrl(
  path: string,
  params?: Record<string, string | number | boolean | undefined>
): string {
  const url = new URL(`${BASE_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

function buildHeaders(skipAuth: boolean): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  if (!skipAuth) {
    const token = getAccessToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  return headers;
}

async function parseResponse<T>(response: Response): Promise<ApiResponse<T>> {
  const text = await response.text();

  if (!text) {
    return { success: response.ok };
  }

  try {
    return JSON.parse(text) as ApiResponse<T>;
  } catch {
    // Non-JSON response
    if (!response.ok) {
      return {
        success: false,
        error: {
          code: "PARSE_ERROR",
          message: `Unexpected response: ${text.slice(0, 100)}`,
        },
      };
    }
    return { success: true };
  }
}

// ─── Token Refresh ───────────────────────────────────────────────────────────

async function doRefresh(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      clearAllTokens();
      return null;
    }

    const data = await parseResponse<{
      accessToken: string;
      refreshToken?: string;
    }>(response);

    if (data.success && data.data?.accessToken) {
      setAccessToken(data.data.accessToken);
      if (data.data.refreshToken) {
        setRefreshToken(data.data.refreshToken);
      }
      return data.data.accessToken;
    }

    clearAllTokens();
    return null;
  } catch {
    clearAllTokens();
    return null;
  }
}

async function refreshAccessToken(): Promise<string | null> {
  if (_isRefreshing && _refreshPromise) {
    // Another request already triggered refresh — wait for it
    return _refreshPromise;
  }

  _isRefreshing = true;
  _refreshPromise = doRefresh().finally(() => {
    _isRefreshing = false;
    _refreshPromise = null;
  });

  return _refreshPromise;
}

// ─── Core Request Function ──────────────────────────────────────────────────

async function request<T>(
  method: string,
  path: string,
  options: RequestOptions = {},
  _isRetry = false
): Promise<ApiResponse<T>> {
  const {
    body,
    params,
    skipAuth = false,
    timeout = DEFAULT_TIMEOUT_MS,
    ...fetchOptions
  } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(buildUrl(path, params), {
      ...fetchOptions,
      method,
      headers: buildHeaders(skipAuth),
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    clearTimeout(timer);

    // ── Handle 401: attempt token refresh once ──────────────────────────────
    if (response.status === 401 && !skipAuth && !_isRetry) {
      const newToken = await refreshAccessToken();

      if (newToken) {
        // Retry original request with new token
        return request<T>(method, path, options, true);
      }

      // Refresh failed → clear session, let app redirect to /login
      clearAllTokens();

      // Dispatch a custom event so AuthProvider can react
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("auth:unauthorized"));
      }

      return {
        success: false,
        error: { code: "UNAUTHORIZED", message: "Session expired. Please login again." },
      };
    }

    const data = await parseResponse<T>(response);

    if (!response.ok && data.success) {
      // Normalize: if server says success but HTTP status is error
      return {
        success: false,
        error: { code: "HTTP_ERROR", message: `HTTP ${response.status}` },
      };
    }

    return data;
  } catch (err) {
    clearTimeout(timer);

    if (err instanceof Error && err.name === "AbortError") {
      return {
        success: false,
        error: { code: "TIMEOUT", message: "Request timed out. Please try again." },
      };
    }

    return {
      success: false,
      error: {
        code: "NETWORK_ERROR",
        message: "Network error. Check your connection.",
      },
    };
  }
}

// ─── Public API Client ───────────────────────────────────────────────────────

export const apiClient = {
  get<T>(path: string, options?: Omit<RequestOptions, "body">) {
    return request<T>("GET", path, options);
  },

  post<T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body">) {
    return request<T>("POST", path, { ...options, body });
  },

  patch<T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body">) {
    return request<T>("PATCH", path, { ...options, body });
  },

  put<T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body">) {
    return request<T>("PUT", path, { ...options, body });
  },

  delete<T>(path: string, options?: Omit<RequestOptions, "body">) {
    return request<T>("DELETE", path, options);
  },
};

export default apiClient;
