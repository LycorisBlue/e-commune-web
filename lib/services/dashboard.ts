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

export const dashboardService = {
  async getDashboardKpis(): Promise<KpiDashboard> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(DASHBOARD_ENDPOINTS.kpis);

    return KpiDashboardSchema.parse({
      recettesDuJour: Number(raw.recettes_jour) || 0,
      tauxRecouvrement: (Number(raw.taux_recouvrement) || 0) * 100,
      objectifMensuel: Number(raw.objectif_mensuel) || 0,
      contribuablesRecenses: Number(raw.nb_contribuables) || 0,
      nbAgents: Number(raw.nb_agents) || 0,
      nbEnAttenteValidation: Number(raw.nb_en_attente_validation) || 0,
    });
  },

  async getEvolution(days = 30): Promise<EvolutionPoint[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(DASHBOARD_ENDPOINTS.evolution, {
      query: { days: String(days) },
    });
    const rows = Array.isArray(raw.data) ? raw.data : [];
    return z.array(EvolutionPointSchema).parse(rows);
  },

  async getParAgent(from?: string, to?: string): Promise<BreakdownItem[]> {
    const query: Record<string, string> = {};
    if (from) query.from = from;
    if (to) query.to = to;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(DASHBOARD_ENDPOINTS.parAgent, { query });
    const rows = Array.isArray(raw.data) ? raw.data : [];
    return z.array(BreakdownItemSchema).parse(rows);
  },

  async getParZone(from?: string, to?: string): Promise<BreakdownItem[]> {
    const query: Record<string, string> = {};
    if (from) query.from = from;
    if (to) query.to = to;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(DASHBOARD_ENDPOINTS.parZone, { query });
    const rows = Array.isArray(raw.data) ? raw.data : [];
    return z.array(BreakdownItemSchema).parse(rows);
  },

  async getParTypeTaxe(from?: string, to?: string): Promise<BreakdownItem[]> {
    const query: Record<string, string> = {};
    if (from) query.from = from;
    if (to) query.to = to;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(DASHBOARD_ENDPOINTS.parTypeTaxe, { query });
    const rows = Array.isArray(raw.data) ? raw.data : [];
    return z.array(BreakdownItemSchema).parse(rows);
  },
};
