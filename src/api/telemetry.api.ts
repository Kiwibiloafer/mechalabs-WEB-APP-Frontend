import apiClient from "@/api/client";
import type { ApiResponse } from "@/types/api.types";
import type { TelemetryResult, TelemetryQueryParams } from "@/types/telemetry.types";

/**
 * GET /devices/:deviceId/telemetry
 * Query params: datastream, from, to, limit
 */
export async function getTelemetryApi(
  deviceId: string,
  params?: TelemetryQueryParams
): Promise<ApiResponse<TelemetryResult>> {
  return apiClient.get<TelemetryResult>(`/devices/${deviceId}/telemetry`, {
    params: {
      datastream: params?.datastream,
      from: params?.from,
      to: params?.to,
      limit: params?.limit,
    },
  });
}
