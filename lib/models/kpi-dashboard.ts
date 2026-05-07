import { z } from "zod";

export const KpiDashboardSchema = z.object({
  recettesDuJour: z.number().min(0),
  tauxRecouvrement: z.number().min(0).max(100),
  objectifMensuel: z.number().min(0),
  contribuablesRecenses: z.number().int().min(0),
  nbAgents: z.number().int().min(0),
  nbEnAttenteValidation: z.number().int().min(0),
});

export type KpiDashboard = z.infer<typeof KpiDashboardSchema>;

export const EvolutionPointSchema = z.object({
  jour: z.string(),
  total: z.number(),
});

export type EvolutionPoint = z.infer<typeof EvolutionPointSchema>;

export const BreakdownItemSchema = z.object({
  agent_id: z.string().optional(),
  agent: z.string().optional(),
  zone: z.string().optional(),
  type_taxe: z.string().optional(),
  nb_encaissements: z.number(),
  total_encaisse: z.number(),
});

export type BreakdownItem = z.infer<typeof BreakdownItemSchema>;
