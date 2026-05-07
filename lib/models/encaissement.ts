import { z } from "zod";

export const EncaissementSchema = z.object({
  id: z.string(),
  date: z.string(),
  montant: z.coerce.number().min(0),
  agentId: z.string(),
  agentName: z.string(),
  contribuableId: z.string(),
  contribuableName: z.string(),
  iuc: z.string().optional(),
  statut: z.enum(["provisoire", "valide", "rejete"]),
  provider: z.enum(["cash", "wave", "orange_money"]).optional().default("cash"),
  typeTaxeLibelle: z.string().nullable().optional(),
  pieceIdentiteUrl: z.string().nullable().optional(),
  validateurNom: z.string().nullable().optional(),
  dateValidation: z.string().nullable().optional(),
  motifRejet: z.string().nullable().optional(),
  reference: z.string().optional(),
});

export type Encaissement = z.infer<typeof EncaissementSchema>;

export const STATUT_LABELS: Record<Encaissement["statut"], string> = {
  provisoire: "En attente",
  valide: "Validé",
  rejete: "Rejeté",
};

export const STATUT_VARIANTS: Record<Encaissement["statut"], "default" | "warning" | "destructive" | "success"> = {
  provisoire: "warning",
  valide: "success",
  rejete: "destructive",
};

export const PROVIDER_LABELS: Record<string, string> = {
  cash: "Espèces",
  wave: "Wave",
  orange_money: "Orange Money",
};
