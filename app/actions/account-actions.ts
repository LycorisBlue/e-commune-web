"use server";

import { revalidatePath } from "next/cache";

import { apiServer } from "@/lib/api/client";
import { AUTH_ENDPOINTS } from "@/lib/api/endpoints";
import { setSession } from "@/lib/auth/session";
import { getAccessToken } from "@/lib/auth/tokens";
import { UserSchema } from "@/lib/models/user";
import { ROUTES } from "@/lib/routes";

export interface ActionState {
  success: boolean;
  message: string;
}

export async function updateProfileAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const nom    = (formData.get("nom") as string ?? "").trim();
  const prenom = (formData.get("prenom") as string ?? "").trim();
  const email  = (formData.get("email") as string ?? "").trim();

  if (!nom || !email) {
    return { success: false, message: "Nom et email sont requis." };
  }

  try {
    const token = await getAccessToken();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.patch(AUTH_ENDPOINTS.updateMe, { nom, prenom: prenom || null, email }, { token: token ?? undefined });

    const mappedUser = {
      id: raw.id,
      firstname: raw.prenom ?? "",
      lastname: raw.nom ?? "",
      email: raw.email ?? "",
      role: raw.role ?? "contribuable",
    };
    const user = UserSchema.parse(mappedUser);
    await setSession({ user });
    revalidatePath(ROUTES.account);
    return { success: true, message: "Profil mis à jour." };
  } catch (err: unknown) {
    return { success: false, message: err instanceof Error ? err.message : "Erreur lors de la mise à jour." };
  }
}

export async function changePasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const currentPassword = formData.get("current_password") as string;
  const newPassword     = formData.get("new_password") as string;
  const confirmPassword = formData.get("confirm_password") as string;

  if (!currentPassword || !newPassword) {
    return { success: false, message: "Tous les champs sont requis." };
  }
  if (newPassword !== confirmPassword) {
    return { success: false, message: "Les mots de passe ne correspondent pas." };
  }
  if (newPassword.length < 6) {
    return { success: false, message: "Le nouveau mot de passe doit contenir au moins 6 caractères." };
  }

  try {
    const token = await getAccessToken();
    await apiServer.post(AUTH_ENDPOINTS.changePassword, {
      current_password: currentPassword,
      new_password: newPassword,
    }, { token: token ?? undefined });
    return { success: true, message: "Mot de passe modifié avec succès." };
  } catch (err: unknown) {
    return { success: false, message: err instanceof Error ? err.message : "Erreur lors du changement de mot de passe." };
  }
}
