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

const rawBaseUrl = process.env.API_BASE_URL ?? "http://localhost:4000/v1";
export const API_BASE_URL = rawBaseUrl.endsWith("/v1") || rawBaseUrl.endsWith("/v1/")
  ? rawBaseUrl
  : `${rawBaseUrl}/v1`;

export const API_TIMEOUT_MS = 30_000;

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
export const AUTH_ENDPOINTS = {
  login: "/auth/login",
  refresh: "/auth/refresh",
  logout: "/auth/logout",
  me: "/auth/me",
  updateMe: "/auth/me",
  changePassword: "/auth/me/change-password",
} as const;

/** Endpoints qui ne doivent PAS recevoir l'header Authorization. */
export const AUTH_PUBLIC_PATHS: ReadonlySet<string> = new Set<string>([
  AUTH_ENDPOINTS.login,
  AUTH_ENDPOINTS.refresh,
]);

// ---------------------------------------------------------------------------
// E-Commune Endpoints
// ---------------------------------------------------------------------------
export const DASHBOARD_ENDPOINTS = {
  kpis: "/dashboard/kpis",
  evolution: "/dashboard/evolution",
  parAgent: "/dashboard/par-agent",
  parZone: "/dashboard/par-zone",
  parTypeTaxe: "/dashboard/par-type-taxe",
} as const;

export const ENCAISSEMENT_ENDPOINTS = {
  list: "/encaissements",
  create: "/encaissements",
  getById: (id: string) => `/encaissements/${id}`,
  valider: (id: string) => `/encaissements/${id}/valider`,
  rejeter: (id: string) => `/encaissements/${id}/rejeter`,
  recu: (id: string) => `/encaissements/${id}/recu`,
  queueValidation: "/encaissements/queue-validation",
  rapprochement: "/encaissements/rapprochement",
} as const;

export const CONTRIBUABLE_ENDPOINTS = {
  list: "/contribuables",
  search: "/contribuables/search",
  map: "/contribuables/map",
  metaZones: "/contribuables/meta/zones",
  metaActivites: "/contribuables/meta/activites",
  getById: (id: string) => `/contribuables/${id}`,
  create: "/contribuables",
  update: (id: string) => `/contribuables/${id}`,
  createCompte: (id: string) => `/contribuables/${id}/compte`,
  manageTaxes: (id: string) => `/contribuables/${id}/taxes`,
  mePaiements: "/contribuables/me/paiements",
  qr: (id: string) => `/contribuables/${id}/qr`,
  scan: "/contribuables/scan",
  registre: (id: string) => `/contribuables/${id}/registre`,
} as const;

export const TYPES_TAXES_ENDPOINTS = {
  list: "/types-taxes",
  getById: (id: string) => `/types-taxes/${id}`,
  create: "/types-taxes",
  update: (id: string) => `/types-taxes/${id}`,
  deactivate: (id: string) => `/types-taxes/${id}`,
} as const;

export const PATENTE_ENDPOINTS = {
  roles: "/patente/roles",
  generate: "/patente/roles/generate",
  updateRole: (id: string) => `/patente/roles/${id}`,
} as const;

export const EXPORT_ENDPOINTS = {
  sigcot: "/export/sigcot",
} as const;

export const UPLOAD_ENDPOINTS = {
  pieceIdentite: "/upload/piece-identite",
} as const;

export const AGENTS_ENDPOINTS = {
  list: "/agents",
  zones: "/agents/zones",
  getById: (id: string) => `/agents/${id}`,
  create: "/agents",
  update: (id: string) => `/agents/${id}`,
  deactivate: (id: string) => `/agents/${id}/deactivate`,
  reactivate: (id: string) => `/agents/${id}/reactivate`,
  stats: (id: string) => `/agents/${id}/stats`,
} as const;

export const AUDIT_ENDPOINTS = {
  list: "/audit-logs",
} as const;

export const ALERTES_ENDPOINTS = {
  list: "/alertes",
} as const;

export const PILOTAGE_ENDPOINTS = {
  synthese: "/pilotage/synthese",
  potentiel: "/pilotage/potentiel",
  projection: "/pilotage/projection",
  ecartsZone: "/pilotage/ecarts-zone",
  scoreAgents: "/pilotage/score-agents",
  scoreAgentMe: "/pilotage/score-agents/me",
  relance: "/pilotage/relance",
  tournee: "/pilotage/relance/tournee",
  markRelance: (id: string) => `/pilotage/relance/${id}`,
  calendrier: "/pilotage/calendrier",
  anomalies: "/pilotage/anomalies",
  simulateur: "/pilotage/simulateur",
  rapport: "/pilotage/rapport-mensuel",
} as const;

export const OBJECTIFS_ENDPOINTS = {
  list: "/objectifs",
  create: "/objectifs",
  update: (id: string) => `/objectifs/${id}`,
  remove: (id: string) => `/objectifs/${id}`,
} as const;
