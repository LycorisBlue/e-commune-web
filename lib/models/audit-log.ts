import { z } from "zod";

export const AuditLogSchema = z.object({
  id: z.string(),
  action: z.string(),
  entity_type: z.string(),
  entity_id: z.string().nullable().optional(),
  details: z.unknown().optional(),
  ip_address: z.string().nullable().optional(),
  created_at: z.string(),
  user_nom: z.string().nullable().optional(),
  user_prenom: z.string().nullable().optional(),
  user_role: z.string().nullable().optional(),
});

export type AuditLog = z.infer<typeof AuditLogSchema>;
