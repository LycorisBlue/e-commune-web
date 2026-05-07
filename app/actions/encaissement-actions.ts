"use server";

import { revalidatePath } from "next/cache";
import { encaissementsService } from "@/lib/services/encaissements";
import { ROUTES } from "@/lib/routes";

export async function validerEncaissementAction(
  _prev: { success: boolean; message: string },
  formData: FormData
) {
  const id = formData.get("id") as string;
  if (!id) return { success: false, message: "ID manquant." };

  try {
    await encaissementsService.valider(id);
    revalidatePath(ROUTES.encaissements);
    return { success: true, message: "Encaissement validé." };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Erreur lors de la validation.";
    return { success: false, message: msg };
  }
}

export async function rejeterEncaissementAction(
  _prev: { success: boolean; message: string },
  formData: FormData
) {
  const id = formData.get("id") as string;
  const motif = (formData.get("motif") as string) || "";
  if (!id) return { success: false, message: "ID manquant." };

  try {
    await encaissementsService.rejeter(id, motif);
    revalidatePath(ROUTES.encaissements);
    return { success: true, message: "Encaissement rejeté." };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Erreur lors du rejet.";
    return { success: false, message: msg };
  }
}
