import { z } from "zod";

const num = z.coerce.number();
const numN = z.coerce.number().nullable().optional();

export const STATUT_TRAJECTOIRE = ["en_avance", "dans_le_rythme", "a_risque", "hors_trajectoire"] as const;
export type StatutTrajectoire = (typeof STATUT_TRAJECTOIRE)[number];

export const STATUT_LABELS: Record<string, string> = {
  en_avance: "En avance",
  dans_le_rythme: "Dans le rythme",
  a_risque: "À risque",
  hors_trajectoire: "Hors trajectoire",
};

export const STATUT_TONE: Record<string, "success" | "warning" | "destructive" | "secondary"> = {
  en_avance: "success",
  dans_le_rythme: "success",
  a_risque: "warning",
  hors_trajectoire: "destructive",
};

export const PRIORITE_TONE: Record<string, "destructive" | "warning" | "secondary"> = {
  haute: "destructive",
  moyenne: "warning",
  faible: "secondary",
};

export const ZoneEcartSchema = z.object({
  zone: z.string(),
  potentiel: num,
  encaisse: num,
  manque_a_gagner: num,
  taux_recouvrement: num,
  nb_contribuables: num.optional().default(0),
  nb_actifs: num.optional().default(0),
  nb_en_retard: num.optional().default(0),
  nb_encaissements: num.optional().default(0),
  agent_responsable: z.string().nullable().optional(),
  a_risque: z.boolean().optional().default(false),
});
export type ZoneEcart = z.infer<typeof ZoneEcartSchema>;

export const TrajectoireSchema = z.object({
  jours_ecoules: num,
  jours_total: num,
  jours_restants: num,
  rythme_actuel_journalier: num,
  rythme_requis_journalier: num,
  projection_fin_exercice: num,
  deficit_projete: num,
  objectif_atteint: z.boolean().optional(),
  date_probable_atteinte: z.string().nullable().optional(),
  taux_realisation: num,
  taux_realisation_objectif: num.optional(),
  taux_projection: num,
  statut: z.string(),
});

export const SyntheseSchema = z.object({
  periode: z.object({ annee: num }).passthrough(),
  nb_contribuables: num,
  potentiel_annuel: num,
  realise: num,
  reste_a_recouvrer: num,
  taux_realisation: num,
  objectif: num,
  source_objectif: z.string(),
  projection_fin_exercice: num,
  manque_a_gagner: num,
  statut: z.string(),
  date_probable_atteinte: z.string().nullable().optional(),
  nb_zones_a_risque: num,
  zones_a_risque: z.array(ZoneEcartSchema).default([]),
  actions_recommandees: z.array(z.string()).default([]),
  trajectoire: TrajectoireSchema,
});
export type Synthese = z.infer<typeof SyntheseSchema>;

export const PotentielItemSchema = z.object({
  type_taxe_id: z.string(),
  code: z.string(),
  libelle: z.string(),
  frequence: z.string(),
  montant: num,
  occurrences_an: num,
  nb_contribuables: num,
  potentiel: num,
});
export const PotentielSchema = z.object({
  periode: z.object({ annee: num }).passthrough(),
  total: num,
  data: z.array(PotentielItemSchema).default([]),
});
export type PotentielItem = z.infer<typeof PotentielItemSchema>;

export const ProjectionSchema = TrajectoireSchema.extend({
  periode: z.object({ annee: num }).passthrough(),
  potentiel_annuel: num,
  realise: num,
  objectif: num,
  source_objectif: z.string(),
});
export type Projection = z.infer<typeof ProjectionSchema>;

export const ScoreAgentSchema = z.object({
  agent_id: z.string(),
  agent: z.string(),
  potentiel_zone: num,
  encaisse: num,
  objectif: num,
  manque_a_gagner: num,
  score: num,
  taux_objectif: num.optional(),
  nb_encaissements: num,
  rang: num,
});
export type ScoreAgent = z.infer<typeof ScoreAgentSchema>;

export const RelanceItemSchema = z.object({
  contribuable_id: z.string(),
  nom: z.string(),
  iuc: z.string(),
  zone: z.string(),
  telephone: z.string().nullable().optional(),
  potentiel: num,
  encaisse: num,
  manque_a_gagner: num,
  taux_recouvrement: num,
  dernier_paiement: z.string().nullable().optional(),
  jours_depuis_dernier_paiement: numN,
  priorite: z.string(),
  motif: z.string(),
  taxes: z.array(z.string()).default([]),
  statut_relance: z.string().nullable().optional(),
});
export type RelanceItem = z.infer<typeof RelanceItemSchema>;

export const CalendrierItemSchema = z.object({
  type_taxe_id: z.string(),
  type_taxe: z.string(),
  frequence: z.string(),
  periode: z.string(),
  echeance: z.string().nullable().optional(),
  date_limite: z.string().nullable().optional(),
  delai_paiement: num.optional().default(0),
  nb_contribuables: num,
  montant_unitaire: num,
  montant_attendu: num,
  statut: z.string(),
  penalite_applicable: num.optional().default(0),
});
export type CalendrierItem = z.infer<typeof CalendrierItemSchema>;

export const AnomalieSchema = z.object({
  type: z.string(),
  severite: z.string(),
  message: z.string(),
}).passthrough();
export const AnomaliesSchema = z.object({
  nb_anomalies: num,
  anomalies: z.array(AnomalieSchema).default([]),
  horodatage: z.string().optional(),
});
export type Anomalie = z.infer<typeof AnomalieSchema>;

export const SimulationSchema = z.object({
  periode: z.object({ annee: num }).passthrough(),
  hypothese: z.record(z.string(), z.unknown()),
  reference: z.object({ potentiel: num, realise: num, projection_fin_exercice: num }),
  simulation: z.object({
    potentiel: num,
    potentiel_nouvelle_taxe: num.optional().default(0),
    taux_recouvrement_applique: num,
    encaissement_attendu: num,
    gain_vs_projection: num,
  }),
});
export type Simulation = z.infer<typeof SimulationSchema>;

export const RegistreTaxeSchema = z.object({
  type_taxe_id: z.string(),
  libelle: z.string(),
  frequence: z.string(),
  montant: num,
  potentiel: num,
  encaisse: num,
  statut: z.string(),
  prochaine_echeance: z.string().nullable().optional(),
  nb_echeances_en_penalite: num.optional().default(0),
});
export const RegistreHistoSchema = z.object({
  id: z.string(),
  montant: num,
  statut: z.string(),
  provider: z.string().nullable().optional(),
  reference: z.string().nullable().optional(),
  date_encaissement: z.string().nullable().optional(),
  type_taxe: z.string().nullable().optional(),
});
export const RegistreSchema = z.object({
  contribuable: z.object({ id: z.string(), iuc: z.string(), nom: z.string(), zone: z.string().nullable().optional() }).passthrough(),
  periode: z.object({ annee: num }).passthrough(),
  potentiel_annuel: num,
  realise_exercice: num,
  dette_estimee: num,
  taxes_dues: z.array(RegistreTaxeSchema).default([]),
  historique: z.array(RegistreHistoSchema).default([]),
});
export type Registre = z.infer<typeof RegistreSchema>;
