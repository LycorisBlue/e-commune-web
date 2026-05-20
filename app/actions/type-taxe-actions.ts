"use server";

import { revalidatePath } from "next/cache";

import { ROUTES } from "@/lib/routes";
import { typesTaxesService } from "@/lib/services/types-taxes";

export type TypeTaxeFormState = {
  success: boolean;
  message: string;
};

export async function createTypeTaxeAction(
  _prev: TypeTaxeFormState,
  formData: FormData,
): Promise<TypeTaxeFormState> {
  const code = ((formData.get("code") as string) ?? "").trim();
  const libelle = ((formData.get("libelle") as string) ?? "").trim();
  const montantRaw = (formData.get("montant") as string) ?? "";
  const frequence = ((formData.get("frequence") as string) ?? "mensuel").trim();
  const delaiRaw = (formData.get("delai_paiement") as string) ?? "";
  const description =
    ((formData.get("description") as string) ?? "").trim() || undefined;

  if (!code || !libelle) {
    return { success: false, message: "Code et libellé requis." };
  }
  const montant = Number(montantRaw);
  if (!Number.isFinite(montant) || montant < 0) {
    return { success: false, message: "Montant invalide." };
  }

  try {
    await typesTaxesService.create({
      code,
      libelle,
      montant,
      frequence,
      delai_paiement: delaiRaw ? Number(delaiRaw) : undefined,
      description,
    });
    revalidatePath(ROUTES.taxes);
    return { success: true, message: `Type "${libelle}" créé.` };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Erreur lors de la création.";
    return { success: false, message: msg };
  }
}

export async function toggleTypeTaxeAction(formData: FormData): Promise<void> {
  const id = (formData.get("id") as string) ?? "";
  const actif = (formData.get("actif") as string) === "1";
  if (!id) return;

  try {
    if (actif) {
      await typesTaxesService.deactivate(id);
    } else {
      await typesTaxesService.update(id, { actif: 1 });
    }
    revalidatePath(ROUTES.taxes);
  } catch {
    // Erreur silencieuse — le toggle re-fetch via revalidate au prochain render
  }
}
