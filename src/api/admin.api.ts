/**
 * Admin API module.
 * All endpoints require ADMIN role on the backend.
 */

import apiClient from "@/api/client";
import type { ApiResponse } from "@/types/api.types";
import type {
  AdminUser,
  AdminUsersResponse,
  AdminRole,
  AdminStats,
  AdminDevice,
  AdminDevicesResponse,
  CreateAdminUserPayload,
} from "@/types/admin.types";

const BASE = "/admin";

/** GET /admin/stats */
export async function getAdminStatsApi(): Promise<ApiResponse<AdminStats>> {
  return apiClient.get<AdminStats>(`${BASE}/stats`);
}

/** GET /admin/roles */
export async function getAdminRolesApi(): Promise<ApiResponse<AdminRole[]>> {
  return apiClient.get<AdminRole[]>(`${BASE}/roles`);
}

/** GET /admin/users?skip=&take= */
export async function getAdminUsersApi(params?: {
  skip?: number;
  take?: number;
}): Promise<ApiResponse<AdminUsersResponse>> {
  return apiClient.get<AdminUsersResponse>(`${BASE}/users`, { params });
}

/** GET /admin/users/:id */
export async function getAdminUserByIdApi(
  id: string
): Promise<ApiResponse<AdminUser>> {
  return apiClient.get<AdminUser>(`${BASE}/users/${id}`);
}

/** POST /admin/users */
export async function createAdminUserApi(
  payload: CreateAdminUserPayload
): Promise<ApiResponse<AdminUser>> {
  return apiClient.post<AdminUser>(`${BASE}/users`, payload);
}

/** DELETE /admin/users/:id */
export async function deleteAdminUserApi(
  userId: string
): Promise<ApiResponse<{ message: string }>> {
  return apiClient.delete<{ message: string }>(`${BASE}/users/${userId}`);
}

/** GET /admin/users/:id/devices */
export async function getAdminUserDevicesApi(
  userId: string
): Promise<ApiResponse<{ devices: AdminDevice[]; total: number }>> {
  return apiClient.get<{ devices: AdminDevice[]; total: number }>(
    `${BASE}/users/${userId}/devices`
  );
}

/** GET /admin/devices?skip=&take= */
export async function getAdminAllDevicesApi(params?: {
  skip?: number;
  take?: number;
}): Promise<ApiResponse<AdminDevicesResponse>> {
  return apiClient.get<AdminDevicesResponse>(`${BASE}/devices`, { params });
}

/** PATCH /admin/users/:id/role  Body: { roleId } */
export async function updateUserRoleApi(
  userId: string,
  roleId: string
): Promise<ApiResponse<AdminUser>> {
  return apiClient.patch<AdminUser>(`${BASE}/users/${userId}/role`, { roleId });
}

/** PATCH /admin/users/:id/toggle — toggles isActive */
export async function toggleUserActiveApi(
  userId: string
): Promise<ApiResponse<Pick<AdminUser, "id" | "email" | "isActive" | "role">>> {
  return apiClient.patch(`${BASE}/users/${userId}/toggle`);
}
