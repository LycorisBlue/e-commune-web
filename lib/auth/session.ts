import "server-only";

import { cookies } from "next/headers";

import { type User, UserSchema } from "@/lib/models/user";

/**
 * Snapshot de session côté serveur.
 *
 * Stocke le profil utilisateur courant dans un cookie HttpOnly distinct
 * des tokens (`app_access` / `app_refresh`). Permet de l'afficher (header,
 * UserMenu) sans avoir à appeler `/auth/me` à chaque page.
 *
 * Le cookie session N'EST PAS la source de vérité d'authentification — c'est
 * le cookie `app_access` qui l'est. Le session cookie est un cache.
 */

const SESSION_COOKIE = "app_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8h

const IS_PROD = process.env.NODE_ENV === "production";

export interface Session {
  user: User;
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    const user = UserSchema.safeParse(parsed?.user);
    if (!user.success) return null;
    return { user: user.data };
  } catch {
    return null;
  }
}

export async function setSession(session: Session): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, JSON.stringify(session), {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE;
