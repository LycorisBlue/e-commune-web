import "server-only";

import { apiServer } from "@/lib/api/client";
import { ALERTES_ENDPOINTS } from "@/lib/api/endpoints";
import { AlertesResponseSchema, type AlertesResponse } from "@/lib/models/alerte";

export const alertesService = {
  async getAlertes(token?: string): Promise<AlertesResponse> {
    const raw = await apiServer.get<unknown>(ALERTES_ENDPOINTS.list, { token });
    return AlertesResponseSchema.parse(raw);
  },
};
