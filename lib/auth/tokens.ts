import "server-only";

import { cookies } from "next/headers";

/**
 * Stockage des tokens JWT en cookies HttpOnly.
 *
 * Deux cookies distincts :
 *   - `app_access`  : access token court (~15min, max-age aligné sur l'expiry du JWT)
 *   - `app_refresh` : refresh token long (~30j)
 *
 * Tous deux `httpOnly: true` (inaccessibles au JS), `secure` en production,
 * `sameSite: "lax"` (CSRF-safe pour la majorité des cas dashboard).
 *
 * Pourquoi pas localStorage ? Pour qu'aucun script tiers (XSS) ne puisse
 * lire les tokens. Les requêtes authentifiées passent par `/api/proxy/*`
 * (BFF) qui re-émet la requête côté serveur en injectant le `Authorization`
 * header depuis ces cookies.
 */

const ACCESS_COOKIE = "app_access";
const REFRESH_COOKIE = "app_refresh";

const ACCESS_MAX_AGE_SECONDS = 60 * 60; // 1h
const REFRESH_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30j

const IS_PROD = process.env.NODE_ENV === "production";

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export async function getAccessToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(ACCESS_COOKIE)?.value ?? null;
}

export async function getRefreshToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(REFRESH_COOKIE)?.value ?? null;
}

export async function setTokens(tokens: TokenPair): Promise<void> {
  const store = await cookies();
  store.set(ACCESS_COOKIE, tokens.accessToken, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_MAX_AGE_SECONDS,
  });
  store.set(REFRESH_COOKIE, tokens.refreshToken, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    maxAge: REFRESH_MAX_AGE_SECONDS,
  });
}

export async function setAccessToken(accessToken: string): Promise<void> {
  const store = await cookies();
  store.set(ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_MAX_AGE_SECONDS,
  });
}

export async function clearTokens(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

export async function hasTokens(): Promise<boolean> {
  const store = await cookies();
  return Boolean(store.get(ACCESS_COOKIE)?.value || store.get(REFRESH_COOKIE)?.value);
}

export const AUTH_COOKIES = {
  access: ACCESS_COOKIE,
  refresh: REFRESH_COOKIE,
} as const;
