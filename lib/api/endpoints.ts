/**
 * URLs et endpoints de l'API.
 *
 * Pattern :
 *   1. Définir l'URL de base via la variable d'environnement `API_BASE_URL`
 *   2. Déclarer les endpoints regroupés par domaine fonctionnel
 *
 * Variables d'environnement attendues :
 *   - `API_BASE_URL`   — utilisé côté serveur (ex: http://localhost:8000/v1)
 *   - `NEXT_PUBLIC_API_BASE_URL` — facultatif, si une lib client fait des
 *      appels DIRECTS à l'API (déconseillé : passer par /api/proxy)
 */

export const API_BASE_URL =
  process.env.API_BASE_URL ?? "http://localhost:8000/v1";

export const API_TIMEOUT_MS = 30_000;

// ---------------------------------------------------------------------------
// Auth — exemple de groupe d'endpoints.
// Dupliquer ce pattern pour chaque domaine fonctionnel (Users, Catalog, ...).
// ---------------------------------------------------------------------------
export const AUTH_ENDPOINTS = {
  login: "/auth/login",
  refresh: "/auth/refresh",
  logout: "/auth/logout",
  me: "/auth/me",
} as const;

/** Endpoints qui ne doivent PAS recevoir l'header Authorization. */
export const AUTH_PUBLIC_PATHS: ReadonlySet<string> = new Set<string>([
  AUTH_ENDPOINTS.login,
  AUTH_ENDPOINTS.refresh,
]);
