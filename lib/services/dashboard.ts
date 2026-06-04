import "server-only";

import { apiServer } from "@/lib/api/client";
import { DASHBOARD_ENDPOINTS } from "@/lib/api/endpoints";
import {
  KpiDashboardSchema,
  EvolutionPointSchema,
  BreakdownItemSchema,
  type KpiDashboard,
  type EvolutionPoint,
  type BreakdownItem,
} from "@/lib/models/kpi-dashboard";
import { z } from "zod";

function dateQuery(from?: string, to?: string, agentId?: string): Record<string, string> {
  const q: Record<string, string> = {};
  if (from)    q.from = from;
  if (to)      q.to = to;
  if (agentId) q.agent_id = agentId;
  return q;
}

export const dashboardService = {
  async getDashboardKpis(token?: string, from?: string, to?: string, agentId?: string): Promise<KpiDashboard> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(DASHBOARD_ENDPOINTS.kpis, {
      query: dateQuery(from, to, agentId),
      token,
    });
    return KpiDashboardSchema.parse({
      recettesDuJour: Number(raw.recettes_jour) || 0,
      tauxRecouvrement: (Number(raw.taux_recouvrement) || 0) * 100,
      objectifMensuel: Number(raw.objectif_mensuel) || 0,
      contribuablesRecenses: Number(raw.nb_contribuables) || 0,
      nbAgents: Number(raw.nb_agents) || 0,
      nbEnAttenteValidation: Number(raw.nb_en_attente_validation) || 0,
    });
  },

  async getEvolution(token?: string, from?: string, to?: string, agentId?: string): Promise<EvolutionPoint[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(DASHBOARD_ENDPOINTS.evolution, {
      query: dateQuery(from, to, agentId),
      token,
    });
    const rows = Array.isArray(raw.data) ? raw.data : [];
    return z.array(EvolutionPointSchema).parse(rows);
  },

  async getParAgent(token?: string, from?: string, to?: string, agentId?: string): Promise<BreakdownItem[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(DASHBOARD_ENDPOINTS.parAgent, {
      query: dateQuery(from, to, agentId),
      token,
    });
    const rows = Array.isArray(raw.data) ? raw.data : [];
    return z.array(BreakdownItemSchema).parse(rows);
  },

  async getParZone(token?: string, from?: string, to?: string, agentId?: string): Promise<BreakdownItem[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(DASHBOARD_ENDPOINTS.parZone, {
      query: dateQuery(from, to, agentId),
      token,
    });
    const rows = Array.isArray(raw.data) ? raw.data : [];
    return z.array(BreakdownItemSchema).parse(rows);
  },

  async getParTypeTaxe(token?: string, from?: string, to?: string, agentId?: string): Promise<BreakdownItem[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(DASHBOARD_ENDPOINTS.parTypeTaxe, {
      query: dateQuery(from, to, agentId),
      token,
    });
    const rows = Array.isArray(raw.data) ? raw.data : [];
    return z.array(BreakdownItemSchema).parse(rows);
  },
};
