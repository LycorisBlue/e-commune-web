import "server-only";

import { apiServer } from "@/lib/api/client";
import { AGENTS_ENDPOINTS } from "@/lib/api/endpoints";
import { AgentSchema, type Agent } from "@/lib/models/agent";
import { z } from "zod";

function mapAgent(raw: Record<string, unknown>): Agent {
  return AgentSchema.parse({
    ...raw,
    actif: raw.actif !== undefined ? (raw.actif === 1 || raw.actif === true) : true,
    zones: Array.isArray(raw.zones) ? raw.zones : [],
    telephone: raw.telephone ?? null,
  });
}

export const agentsService = {
  async list(params?: {
    zone?: string;
    actif?: boolean;
    page?: number;
    limit?: number;
  }, token?: string): Promise<{ data: Agent[]; total: number; page: number; limit: number }> {
    const query: Record<string, string> = {};
    if (params?.zone) query.zone = params.zone;
    if (params?.actif !== undefined) query.actif = String(params.actif);
    if (params?.page) query.page = String(params.page);
    if (params?.limit) query.limit = String(params.limit);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(AGENTS_ENDPOINTS.list, { query, token });
    const rows = Array.isArray(raw.data) ? raw.data : [];
    return {
      data: z.array(AgentSchema).parse(rows.map((r: Record<string, unknown>) => mapAgent(r))),
      total: raw.total ?? rows.length,
      page: raw.page ?? 1,
      limit: raw.limit ?? rows.length,
    };
  },

  async getById(id: string): Promise<Agent> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(AGENTS_ENDPOINTS.getById(id));
    return mapAgent(raw);
  },

  async create(payload: {
    email: string;
    nom: string;
    prenom?: string;
    telephone?: string;
    password: string;
    role?: string;
    zones?: string[];
  }): Promise<Agent> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.post(AGENTS_ENDPOINTS.create, payload);
    return mapAgent(raw);
  },

  async update(id: string, payload: {
    email?: string;
    nom?: string;
    prenom?: string;
    password?: string;
    zones?: string[];
  }): Promise<Agent> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.patch(AGENTS_ENDPOINTS.update(id), payload);
    return mapAgent(raw);
  },

  async deactivate(id: string): Promise<Agent> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.post(AGENTS_ENDPOINTS.deactivate(id));
    return mapAgent(raw);
  },

  async reactivate(id: string): Promise<Agent> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.post(AGENTS_ENDPOINTS.reactivate(id));
    return mapAgent(raw);
  },

  async getStats(id: string): Promise<unknown> {
    return apiServer.get<unknown>(AGENTS_ENDPOINTS.stats(id));
  },

  async getZones(): Promise<string[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(AGENTS_ENDPOINTS.zones);
    return (raw.data as string[]) ?? [];
  },
};
