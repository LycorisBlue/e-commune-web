import { z } from "zod";

export const TypeTaxeSchema = z.object({
  id: z.string(),
  code: z.string(),
  libelle: z.string(),
  montant: z.coerce.number(),
  frequence: z.enum(["journalier", "mensuel", "annuel"]),
  delai_paiement: z.coerce.number().int().nullable().optional(),
  description: z.string().nullable().optional(),
  actif: z.coerce.number().int(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export type TypeTaxe = z.infer<typeof TypeTaxeSchema>;

export const FREQUENCE_LABELS: Record<TypeTaxe["frequence"], string> = {
  journalier: "Journalier",
  mensuel: "Mensuel",
  annuel: "Annuel",
};
