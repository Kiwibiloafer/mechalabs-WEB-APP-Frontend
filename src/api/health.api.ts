import apiClient from "@/api/client";
import type { ApiResponse } from "@/types/api.types";

export interface HealthData {
  status: string;
  timestamp: string;
  uptime: number;
  services: {
    api: string;
    database: string;
    mqtt: string;
  };
}

export async function getHealthApi(): Promise<ApiResponse<HealthData>> {
  return apiClient.get<HealthData>("/health");
}
