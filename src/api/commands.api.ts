import apiClient from "@/api/client";
import type { ApiResponse } from "@/types/api.types";
import type {
  Command,
  CommandListResponse,
  CreateCommandPayload,
  CommandStatus,
} from "@/types/telemetry.types";

const base = (deviceId: string) => `/devices/${deviceId}/commands`;

/**
 * POST /devices/:deviceId/commands
 * Payload: { datastream: key, value: string|number|boolean }
 */
export async function sendCommandApi(
  deviceId: string,
  payload: CreateCommandPayload
): Promise<ApiResponse<Command>> {
  return apiClient.post<Command>(base(deviceId), payload);
}

/**
 * GET /devices/:deviceId/commands?skip=&take=&status=
 */
export async function getCommandsApi(
  deviceId: string,
  params?: { skip?: number; take?: number; status?: CommandStatus }
): Promise<ApiResponse<CommandListResponse>> {
  return apiClient.get<CommandListResponse>(base(deviceId), { params });
}

/**
 * GET /devices/:deviceId/commands/:commandId
 */
export async function getCommandByIdApi(
  deviceId: string,
  commandId: string
): Promise<ApiResponse<Command>> {
  return apiClient.get<Command>(`${base(deviceId)}/${commandId}`);
}
