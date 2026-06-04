"use server";

import { revalidatePath } from "next/cache";
import { contribuablesService } from "@/lib/services/contribuables";
import { ROUTES } from "@/lib/routes";
import type { Contribuable } from "@/lib/models/contribuable";

export type CreateContribuableState = {
  success: boolean;
  message: string;
  contribuable?: Contribuable;
};

export async function createContribuableAction(
  _prev: CreateContribuableState,
  formData: FormData
): Promise<CreateContribuableState> {
  const iuc           = (formData.get("iuc") as string ?? "").trim() || undefined;
  const nom           = (formData.get("nom") as string ?? "").trim();
  const nif_cni       = (formData.get("nif_cni") as string ?? "").trim() || undefined;
  const telephone     = (formData.get("telephone") as string ?? "").trim() || undefined;
  const type_activite = (formData.get("type_activite") as string ?? "").trim();
  const zone          = (formData.get("zone") as string ?? "").trim() || undefined;
  const type_taxe_ids = formData.getAll("type_taxe_ids") as string[];

  if (!nom || !type_activite) {
    return { success: false, message: "Nom et type d'activité sont requis." };
  }

  try {
    const created = await contribuablesService.create({ iuc, nom, nif_cni, telephone, type_activite, zone, type_taxe_ids });
    revalidatePath(ROUTES.contribuables);
    revalidatePath(ROUTES.dashboard);
    return { success: true, message: `Contribuable "${nom}" créé avec succès.`, contribuable: created };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Erreur lors de la création.";
    return { success: false, message: msg };
  }
}

export async function getContribuableQrAction(id: string) {
  try {
    return { success: true as const, data: await contribuablesService.getQr(id) };
  } catch (err: unknown) {
    return { success: false as const, message: err instanceof Error ? err.message : "Erreur QR" };
  }
}
