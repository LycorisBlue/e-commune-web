import { z } from "zod";

export const AlerteSchema = z.object({
  type: z.string(),
  severite: z.enum(["eleve", "moyen"]),
  message: z.string(),
  agent_id: z.string().optional(),
  nb_encaissements: z.number().optional(),
  nb_roles: z.number().optional(),
  zones: z.array(z.string()).optional(),
});

export type Alerte = z.infer<typeof AlerteSchema>;

export const AlertesResponseSchema = z.object({
  nb_alertes: z.number(),
  alertes: z.array(AlerteSchema),
  horodatage: z.string(),
});

export type AlertesResponse = z.infer<typeof AlertesResponseSchema>;
