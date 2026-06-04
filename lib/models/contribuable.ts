import { z } from "zod";
import { TypeTaxeSchema } from "./type-taxe";

export const ContribuableSchema = z.object({
  id: z.string(),
  iuc: z.string(),
  nom: z.string(),
  nif_cni: z.string().nullable().optional(),
  telephone: z.string().nullable().optional(),
  type_activite: z.string(),
  zone: z.string().nullable().optional(),
  photo_url: z.string().nullable().optional(),
  agent_id: z.string().nullable().optional(),
  agent_nom: z.string().nullable().optional(),
  agent_prenom: z.string().nullable().optional(),
  user_id: z.string().nullable().optional(),
  localisation: z.unknown().nullable().optional(),
  types_taxes: z.array(TypeTaxeSchema.pick({ id: true, code: true, libelle: true, montant: true, frequence: true })).optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
  // champs carte / statut paiement (réponse map)
  statutPaiement: z.enum(["a_jour", "en_retard"]).optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
});

export type Contribuable = z.infer<typeof ContribuableSchema>;
