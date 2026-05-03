/**
 * Constantes de routes de l'application.
 *
 * Centralise les chemins pour éviter qu'ils soient dispersés dans le code.
 * Toujours importer depuis `@/lib/routes` plutôt qu'écrire le path en dur.
 */
export const ROUTES = {
  home: "/",
  login: "/login",
  dashboard: "/dashboard",
  account: "/account",
} as const;

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = (typeof ROUTES)[RouteKey];
