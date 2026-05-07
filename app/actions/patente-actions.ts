"use server";

import { patenteService } from "@/lib/services/patente";
import { revalidatePath } from "next/cache";

export async function generateRolesAction() {
  try {
    await patenteService.generateRoles();
    revalidatePath("/patente");
    return { success: true, message: "Les avis de paiement ont été générés avec succès." };
  } catch {
    return { success: false, message: "Erreur lors de la génération des avis." };
  }
}
