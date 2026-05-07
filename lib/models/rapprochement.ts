import { z } from "zod";

export const RapprochementAgentSchema = z.object({
  agent_id: z.string(),
  agent: z.string(),
  nb_transactions: z.number(),
  total_encaisse: z.number(),
  premiere_collecte: z.string().nullable().optional(),
  derniere_collecte: z.string().nullable().optional(),
});

export const RapprochementSchema = z.object({
  date: z.string(),
  agents: z.array(RapprochementAgentSchema),
  total_general: z.number(),
  total_transactions: z.number(),
});

export type RapprochementAgent = z.infer<typeof RapprochementAgentSchema>;
export type Rapprochement = z.infer<typeof RapprochementSchema>;
