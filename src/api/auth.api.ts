/**
 * Auth API module — all authentication-related HTTP calls.
 * Uses the centralized apiClient; never imports fetch directly.
 */

import apiClient from "@/api/client";
import type {
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  RegisterResponse,
  RefreshResponse,
  User,
} from "@/types/auth.types";
import type { ApiResponse } from "@/types/api.types";

/**
 * POST /auth/login
 * Returns access + refresh tokens and user data.
 */
export async function loginApi(
  payload: LoginPayload
): Promise<ApiResponse<LoginResponse>> {
  return apiClient.post<LoginResponse>("/auth/login", payload, {
    skipAuth: true,
  });
}

/**
 * POST /auth/register
 * Creates a new user account.
 */
export async function registerApi(
  payload: RegisterPayload
): Promise<ApiResponse<RegisterResponse>> {
  return apiClient.post<RegisterResponse>("/auth/register", payload, {
    skipAuth: true,
  });
}

/**
 * POST /auth/refresh
 * Exchanges a refresh token for a new access token.
 * Called internally by apiClient — exposed here for testing.
 */
export async function refreshTokenApi(
  refreshToken: string
): Promise<ApiResponse<RefreshResponse>> {
  return apiClient.post<RefreshResponse>(
    "/auth/refresh",
    { refreshToken },
    { skipAuth: true }
  );
}

/**
 * GET /auth/me
 * Returns the current authenticated user with permissions.
 */
export async function getMeApi(): Promise<ApiResponse<User>> {
  return apiClient.get<User>("/auth/me");
}

/**
 * POST /auth/logout
 * Invalidates the current session on the backend.
 */
export async function logoutApi(): Promise<ApiResponse<void>> {
  return apiClient.post<void>("/auth/logout");
}
