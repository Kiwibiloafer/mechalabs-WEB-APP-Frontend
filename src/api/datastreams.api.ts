/**
 * Datastreams API module.
 */

import apiClient from "@/api/client";
import type { ApiResponse } from "@/types/api.types";
import type {
  Datastream,
  CreateDatastreamPayload,
  UpdateDatastreamPayload,
} from "@/types/device.types";

function base(deviceId: string) {
  return `/devices/${deviceId}/datastreams`;
}

/**
 * GET /devices/:deviceId/datastreams
 */
export async function getDatastreamsApi(
  deviceId: string
): Promise<ApiResponse<Datastream[]>> {
  return apiClient.get<Datastream[]>(base(deviceId));
}

/**
 * GET /devices/:deviceId/datastreams/:key
 */
export async function getDatastreamByKeyApi(
  deviceId: string,
  key: string
): Promise<ApiResponse<Datastream>> {
  return apiClient.get<Datastream>(`${base(deviceId)}/${key}`);
}

/**
 * POST /devices/:deviceId/datastreams
 */
export async function createDatastreamApi(
  deviceId: string,
  payload: CreateDatastreamPayload
): Promise<ApiResponse<Datastream>> {
  return apiClient.post<Datastream>(base(deviceId), payload);
}

/**
 * PATCH /devices/:deviceId/datastreams/:key
 */
export async function updateDatastreamApi(
  deviceId: string,
  key: string,
  payload: UpdateDatastreamPayload
): Promise<ApiResponse<Datastream>> {
  return apiClient.patch<Datastream>(`${base(deviceId)}/${key}`, payload);
}

/**
 * DELETE /devices/:deviceId/datastreams/:key
 */
export async function deleteDatastreamApi(
  deviceId: string,
  key: string
): Promise<ApiResponse<void>> {
  return apiClient.delete<void>(`${base(deviceId)}/${key}`);
}
