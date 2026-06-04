import "server-only";

import { apiServer } from "@/lib/api/client";
import { PILOTAGE_ENDPOINTS, CONTRIBUABLE_ENDPOINTS } from "@/lib/api/endpoints";
import {
  SyntheseSchema,
  PotentielSchema,
  ProjectionSchema,
  ZoneEcartSchema,
  ScoreAgentSchema,
  RelanceItemSchema,
  CalendrierItemSchema,
  AnomaliesSchema,
  SimulationSchema,
  RegistreSchema,
  type Synthese,
  type Projection,
  type ZoneEcart,
  type ScoreAgent,
  type RelanceItem,
  type CalendrierItem,
  type Simulation,
  type Registre,
} from "@/lib/models/pilotage";
import { z } from "zod";

function q(annee?: number): Record<string, string> {
  return annee ? { annee: String(annee) } : {};
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const dataOf = (raw: any) => (Array.isArray(raw) ? raw : (raw?.data ?? []));

export interface SimulateurPayload {
  croissance_contribuables_pct?: number;
  taux_recouvrement_cible_pct?: number;
  ajustement_montants_pct?: number;
  nouvelle_taxe?: { montant: number; frequence: string; nb_contribuables: number; jours_activite_an?: number };
}

export const pilotageService = {
  async synthese(token?: string, annee?: number): Promise<Synthese> {
    const raw = await apiServer.get<unknown>(PILOTAGE_ENDPOINTS.synthese, { query: q(annee), token });
    return SyntheseSchema.parse(raw);
  },

  async potentiel(token?: string, annee?: number) {
    const raw = await apiServer.get<unknown>(PILOTAGE_ENDPOINTS.potentiel, { query: q(annee), token });
    return PotentielSchema.parse(raw);
  },

  async projection(token?: string, annee?: number): Promise<Projection> {
    const raw = await apiServer.get<unknown>(PILOTAGE_ENDPOINTS.projection, { query: q(annee), token });
    return ProjectionSchema.parse(raw);
  },

  async ecartsZone(token?: string, annee?: number): Promise<ZoneEcart[]> {
    const raw = await apiServer.get<unknown>(PILOTAGE_ENDPOINTS.ecartsZone, { query: q(annee), token });
    return z.array(ZoneEcartSchema).parse(dataOf(raw));
  },

  async scoreAgents(token?: string, annee?: number): Promise<ScoreAgent[]> {
    const raw = await apiServer.get<unknown>(PILOTAGE_ENDPOINTS.scoreAgents, { query: q(annee), token });
    return z.array(ScoreAgentSchema).parse(dataOf(raw));
  },

  async relance(
    token?: string,
    annee?: number,
    opts?: { zone?: string; priorite?: string; limit?: number },
  ): Promise<RelanceItem[]> {
    const query: Record<string, string> = q(annee);
    if (opts?.zone) query.zone = opts.zone;
    if (opts?.priorite) query.priorite = opts.priorite;
    if (opts?.limit) query.limit = String(opts.limit);
    const raw = await apiServer.get<unknown>(PILOTAGE_ENDPOINTS.relance, { query, token });
    return z.array(RelanceItemSchema).parse(dataOf(raw));
  },

  async calendrier(token?: string, annee?: number): Promise<CalendrierItem[]> {
    const raw = await apiServer.get<unknown>(PILOTAGE_ENDPOINTS.calendrier, { query: q(annee), token });
    return z.array(CalendrierItemSchema).parse(dataOf(raw));
  },

  async anomalies(token?: string, annee?: number) {
    const raw = await apiServer.get<unknown>(PILOTAGE_ENDPOINTS.anomalies, { query: q(annee), token });
    return AnomaliesSchema.parse(raw);
  },

  async simulateur(payload: SimulateurPayload, token?: string, annee?: number): Promise<Simulation> {
    const raw = await apiServer.post<unknown>(PILOTAGE_ENDPOINTS.simulateur, payload, { query: q(annee), token });
    return SimulationSchema.parse(raw);
  },

  async registre(id: string, token?: string): Promise<Registre> {
    const raw = await apiServer.get<unknown>(CONTRIBUABLE_ENDPOINTS.registre(id), { token });
    return RegistreSchema.parse(raw);
  },
};
