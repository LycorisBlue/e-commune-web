"use server";

import { agentsService } from "@/lib/services/agents";
import { revalidatePath } from "next/cache";

export async function createAgentAction(
  _prev: { success: boolean; message: string },
  formData: FormData
) {
  const email = formData.get("email") as string;
  const nom = formData.get("nom") as string;
  const prenom = formData.get("prenom") as string;
  const telephone = formData.get("telephone") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as string;
  const zonesRaw = formData.get("zones") as string;

  if (!email || !nom || !password) {
    return { success: false, message: "Email, nom et mot de passe requis." };
  }

  try {
    await agentsService.create({
      email,
      nom,
      prenom: prenom || undefined,
      telephone: telephone || undefined,
      password,
      role: role || "agent_collecteur",
      zones: zonesRaw ? zonesRaw.split(",").map((z) => z.trim()).filter(Boolean) : [],
    });
    revalidatePath("/agents");
    return { success: true, message: "Agent créé avec succès." };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Erreur lors de la création.";
    return { success: false, message: msg };
  }
}

export async function updateAgentAction(
  _prev: { success: boolean; message: string },
  formData: FormData
) {
  const id = formData.get("id") as string;
  const email = formData.get("email") as string;
  const nom = formData.get("nom") as string;
  const prenom = formData.get("prenom") as string;
  const telephone = formData.get("telephone") as string;
  const password = formData.get("password") as string;
  const zonesRaw = formData.get("zones") as string;

  if (!id) return { success: false, message: "ID agent manquant." };

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payload: any = {};
    if (email) payload.email = email;
    if (nom) payload.nom = nom;
    if (prenom !== undefined) payload.prenom = prenom || undefined;
    if (telephone !== undefined) payload.telephone = telephone || null;
    if (password) payload.password = password;
    if (zonesRaw !== undefined) payload.zones = zonesRaw ? zonesRaw.split(",").map((z) => z.trim()).filter(Boolean) : [];

    await agentsService.update(id, payload);
    revalidatePath("/agents");
    return { success: true, message: "Agent mis à jour." };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Erreur lors de la mise à jour.";
    return { success: false, message: msg };
  }
}

export async function toggleAgentAction(formData: FormData) {
  const id = formData.get("id") as string;
  const actif = formData.get("actif") === "true";

  try {
    if (actif) {
      await agentsService.deactivate(id);
    } else {
      await agentsService.reactivate(id);
    }
    revalidatePath("/agents");
  } catch {
    // silently fail, page will show stale state
  }
}
