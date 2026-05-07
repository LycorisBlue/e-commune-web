import { z } from "zod";

export const RolePatenteSchema = z.object({
  id: z.string(),
  contribuableId: z.string(),
  contribuableNom: z.string().optional(),
  montantPrincipal: z.coerce.number().min(0),
  penalite: z.coerce.number().min(0),
  montantTotal: z.coerce.number().min(0),
  statut: z.enum(["en_attente", "paye", "en_retard"]),
  dateEmission: z.string().datetime(),
  dateEcheance: z.string().datetime(),
});

export type RolePatente = z.infer<typeof RolePatenteSchema>;
