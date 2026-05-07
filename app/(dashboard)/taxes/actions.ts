"use server";

import { revalidatePath } from "next/cache";
import { typesTaxesService } from "@/lib/services/types-taxes";
import { ROUTES } from "@/lib/routes";

export interface TaxeFormState {
  error: string | null;
  success: boolean;
}

export async function createTaxeAction(
  _prev: TaxeFormState,
  formData: FormData,
): Promise<TaxeFormState> {
  const code             = String(formData.get("code") ?? "").trim().toLowerCase().replace(/\s+/g, "_");
  const libelle          = String(formData.get("libelle") ?? "").trim();
  const montantRaw       = String(formData.get("montant") ?? "");
  const frequence        = String(formData.get("frequence") ?? "journalier");
  const delaiRaw         = String(formData.get("delai_paiement") ?? "").trim();
  const description      = String(formData.get("description") ?? "").trim() || undefined;

  if (!code || !libelle || !montantRaw) {
    return { error: "Code, libellé et montant sont requis.", success: false };
  }

  const montant = parseFloat(montantRaw);
  if (isNaN(montant) || montant <= 0) {
    return { error: "Le montant doit être un nombre positif.", success: false };
  }

  if (!/^[a-z0-9_]+$/.test(code)) {
    return { error: "Code : uniquement lettres minuscules, chiffres et underscores.", success: false };
  }

  let delai_paiement: number | null = null;
  if (delaiRaw) {
    const parsed = parseInt(delaiRaw, 10);
    if (isNaN(parsed) || parsed < 0) {
      return { error: "Le délai doit être un entier positif (en jours).", success: false };
    }
    delai_paiement = parsed;
  }

  try {
    await typesTaxesService.create({ code, libelle, montant, frequence, delai_paiement, description });
    revalidatePath(ROUTES.taxes);
    return { error: null, success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Erreur lors de la création.";
    return { error: msg, success: false };
  }
}
