/**
 * Devices API module.
 * All calls go through the centralized apiClient.
 */

import apiClient from "@/api/client";
import type { ApiResponse } from "@/types/api.types";
import type {
  Device,
  DeviceListResponse,
  CreateDevicePayload,
  UpdateDevicePayload,
  CreateDeviceResponse,
} from "@/types/device.types";

const BASE = "/devices";

/**
 * GET /devices?skip=&take=
 * Returns { devices, total }
 */
export async function getDevicesApi(params?: {
  skip?: number;
  take?: number;
}): Promise<ApiResponse<DeviceListResponse>> {
  return apiClient.get<DeviceListResponse>(BASE, { params });
}

/**
 * GET /devices/:id  (accepts both internal UUID and human-readable deviceId)
 */
export async function getDeviceByIdApi(
  id: string
): Promise<ApiResponse<Device>> {
  return apiClient.get<Device>(`${BASE}/${id}`);
}

/**
 * POST /devices
 * Returns { device, credentials: { deviceId, deviceSecret } }
 */
export async function createDeviceApi(
  payload: CreateDevicePayload
): Promise<ApiResponse<CreateDeviceResponse>> {
  return apiClient.post<CreateDeviceResponse>(BASE, payload);
}

/**
 * PATCH /devices/:id
 */
export async function updateDeviceApi(
  id: string,
  payload: UpdateDevicePayload
): Promise<ApiResponse<Device>> {
  return apiClient.patch<Device>(`${BASE}/${id}`, payload);
}

/**
 * DELETE /devices/:id
 */
export async function deleteDeviceApi(
  id: string
): Promise<ApiResponse<void>> {
  return apiClient.delete<void>(`${BASE}/${id}`);
}

/**
 * POST /devices/:id/regenerate-secret
 * Body: { accountPassword: string }
 * Returns: { deviceId, deviceSecret } (shown once only)
 */
export async function regenerateSecretApi(
  id: string,
  accountPassword: string
): Promise<ApiResponse<{ deviceId: string; deviceSecret: string }>> {
  return apiClient.post<{ deviceId: string; deviceSecret: string }>(
    `${BASE}/${id}/regenerate-secret`,
    { accountPassword }
  );
}
