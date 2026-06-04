"use server";

import { pilotageService, type SimulateurPayload } from "@/lib/services/pilotage";
import type { Simulation } from "@/lib/models/pilotage";

export type SimulationState = { simulation: Simulation | null; error: string | null };

export async function runSimulationAction(
  _prev: SimulationState,
  formData: FormData,
): Promise<SimulationState> {
  const numOr = (k: string): number | undefined => {
    const v = formData.get(k) as string;
    return v !== null && v !== "" ? Number(v) : undefined;
  };

  const payload: SimulateurPayload = {
    croissance_contribuables_pct: numOr("croissance_contribuables_pct"),
    taux_recouvrement_cible_pct: numOr("taux_recouvrement_cible_pct"),
    ajustement_montants_pct: numOr("ajustement_montants_pct"),
  };

  const ntMontant = numOr("nt_montant");
  const ntNb = numOr("nt_nb");
  if (ntMontant && ntNb) {
    payload.nouvelle_taxe = {
      montant: ntMontant,
      frequence: (formData.get("nt_frequence") as string) || "mensuel",
      nb_contribuables: ntNb,
    };
  }

  try {
    const simulation = await pilotageService.simulateur(payload);
    return { simulation, error: null };
  } catch (err) {
    return { simulation: null, error: err instanceof Error ? err.message : "Erreur de simulation." };
  }
}
