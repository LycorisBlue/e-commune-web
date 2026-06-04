"use server";

import { revalidatePath } from "next/cache";

import { apiServer } from "@/lib/api/client";
import { PILOTAGE_ENDPOINTS } from "@/lib/api/endpoints";
import { ROUTES } from "@/lib/routes";

export async function marquerRelanceAction(formData: FormData): Promise<void> {
  const id = (formData.get("contribuable_id") as string) || "";
  const statut = (formData.get("statut") as string) || "relance";
  const canal = ((formData.get("canal") as string) || "").trim() || undefined;
  if (!id) return;
  try {
    await apiServer.post(PILOTAGE_ENDPOINTS.markRelance(id), { statut, canal });
    revalidatePath(ROUTES.pilotage.relance);
  } catch {
    // re-fetch au prochain rendu
  }
}
