import { z } from "zod";

export const AgentSchema = z.object({
  id: z.string(),
  email: z.string(),
  nom: z.string(),
  prenom: z.string().nullable().optional(),
  telephone: z.string().nullable().optional(),
  role: z.string(),
  actif: z.union([z.boolean(), z.number()]),
  zones: z.array(z.string()),
  stats_jour: z.object({
    nb_encaissements: z.number(),
    total_encaisse: z.number(),
  }).optional(),
  nb_contribuables: z.number().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export type Agent = z.infer<typeof AgentSchema>;
