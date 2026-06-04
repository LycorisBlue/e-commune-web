import { z } from "zod";

export const OBJECTIF_PORTEES = ["commune", "zone", "type_taxe", "agent"] as const;
export type ObjectifPortee = (typeof OBJECTIF_PORTEES)[number];

export const PORTEE_LABELS: Record<ObjectifPortee, string> = {
  commune: "Commune",
  zone: "Zone",
  type_taxe: "Type de taxe",
  agent: "Agent",
};

export const ObjectifSchema = z.object({
  id: z.string(),
  portee: z.enum(OBJECTIF_PORTEES),
  zone_nom: z.string().nullable().optional(),
  type_taxe_id: z.string().nullable().optional(),
  agent_id: z.string().nullable().optional(),
  annee: z.coerce.number().int(),
  periode: z.string(),
  montant_cible: z.coerce.number(),
  taux_cible: z.coerce.number().nullable().optional(),
  type_taxe_libelle: z.string().nullable().optional(),
  agent_nom: z.string().nullable().optional(),
  created_at: z.string().optional(),
});

export type Objectif = z.infer<typeof ObjectifSchema>;
