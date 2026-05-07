"use server";

import { redirect } from "next/navigation";

import { ROUTES, getHomeRoute } from "@/lib/routes";
import { ApiException } from "@/lib/api/exceptions";
import { authService } from "@/lib/services/auth";

import { setTokens, clearTokens } from "./tokens";
import { setSession, clearSession } from "./session";

/**
 * Server Actions de la couche auth.
 *
 * Consommées par les formulaires côté client via `useActionState` (React 19)
 * ou directement par des `<form action={loginAction}>`.
 */

export interface LoginFormState {
  error: string | null;
  fieldErrors: Record<string, string[]> | null;
}

export async function loginAction(
  _prevState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return {
      error: "Email et mot de passe requis",
      fieldErrors: null,
    };
  }

  try {
    const { user, accessToken, refreshToken } = await authService.login({
      email,
      password,
    });

    await setTokens({ accessToken, refreshToken });
    await setSession({ user });
    redirect(getHomeRoute(user.role));
  } catch (err) {
    if (err instanceof ApiException) {
      return {
        error: err.message,
        fieldErrors: err.errors,
      };
    }
    return {
      error: "Une erreur est survenue. Veuillez réessayer.",
      fieldErrors: null,
    };
  }

}

export async function logoutAction(): Promise<void> {
  try {
    await authService.logout();
  } catch {
    // On purge les cookies même si le serveur a échoué.
  } finally {
    await clearTokens();
    await clearSession();
  }

  redirect(ROUTES.login);
}
