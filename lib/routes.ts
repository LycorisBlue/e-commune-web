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
  encaissements: "/encaissements",
  patente: "/patente",
  carte: "/carte",
  exportSigcot: "/api/export/sigcot",
  contribuables: "/contribuables",
  taxes: "/taxes",
  agents: "/agents",
  alertes: "/alertes",
  auditLogs: "/audit-logs",
} as const;

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = (typeof ROUTES)[RouteKey];

/** Page d'accueil selon le rôle après connexion. */
export function getHomeRoute(role: string | undefined): string {
  switch (role) {
    case "regisseur":    return ROUTES.encaissements;
    case "maire":
    case "dgs":          return ROUTES.dashboard;
    default:             return ROUTES.dashboard;
  }
}
