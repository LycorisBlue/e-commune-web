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
  exportSigcot: "/export-sigcot",
  contribuables: "/contribuables",
  contribuable: (id: string) => `/contribuables/${id}`,
  taxes: "/taxes",
  agents: "/agents",
  alertes: "/alertes",
  auditLogs: "/audit-logs",
  pilotage: {
    synthese: "/pilotage",
    ecartsZone: "/pilotage/ecarts-zone",
    scoresAgents: "/pilotage/scores-agents",
    relance: "/pilotage/relance",
    calendrier: "/pilotage/calendrier",
    simulateur: "/pilotage/simulateur",
    anomalies: "/pilotage/anomalies",
    rapports: "/pilotage/rapports",
    objectifs: "/pilotage/objectifs",
  },
} as const;

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = string;

/** Page d'accueil selon le rôle après connexion. */
export function getHomeRoute(role: string | undefined): string {
  switch (role) {
    case "regisseur":    return ROUTES.encaissements;
    case "maire":
    case "dgs":          return ROUTES.dashboard;
    default:             return ROUTES.dashboard;
  }
}
