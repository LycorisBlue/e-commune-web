"use server";

import { revalidatePath } from "next/cache";

import { ROUTES } from "@/lib/routes";
import { objectifsService } from "@/lib/services/objectifs";

export type ObjectifFormState = { success: boolean; message: string };

export async function createObjectifAction(
  _prev: ObjectifFormState,
  formData: FormData,
): Promise<ObjectifFormState> {
  const portee = ((formData.get("portee") as string) || "commune").trim();
  const annee = Number(formData.get("annee"));
  const periode = ((formData.get("periode") as string) || "annee").trim();
  const montant_cible = Number(formData.get("montant_cible") || 0);
  const tauxRaw = (formData.get("taux_cible") as string) || "";
  const zone_nom = ((formData.get("zone_nom") as string) || "").trim() || undefined;
  const type_taxe_id = ((formData.get("type_taxe_id") as string) || "").trim() || undefined;
  const agent_id = ((formData.get("agent_id") as string) || "").trim() || undefined;

  if (!annee || annee < 2000) return { success: false, message: "Année invalide." };
  if (!Number.isFinite(montant_cible) || montant_cible < 0) return { success: false, message: "Montant cible invalide." };

  try {
    await objectifsService.create({
      portee,
      annee,
      periode,
      montant_cible,
      taux_cible: tauxRaw ? Number(tauxRaw) / 100 : undefined,
      zone_nom: portee === "zone" ? zone_nom : undefined,
      type_taxe_id: portee === "type_taxe" ? type_taxe_id : undefined,
      agent_id: portee === "agent" ? agent_id : undefined,
    });
    revalidatePath(ROUTES.pilotage.objectifs);
    revalidatePath(ROUTES.pilotage.synthese);
    return { success: true, message: "Objectif enregistré." };
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : "Erreur lors de l'enregistrement." };
  }
}

export async function deleteObjectifAction(formData: FormData): Promise<void> {
  const id = (formData.get("id") as string) || "";
  if (!id) return;
  try {
    await objectifsService.remove(id);
    revalidatePath(ROUTES.pilotage.objectifs);
    revalidatePath(ROUTES.pilotage.synthese);
  } catch {
    // re-fetch au prochain rendu
  }
}
