/**
 * DEV FLAGS — ne PAS committer à `true` en production.
 *
 * Ces constantes permettent de bypasser certains guardrails métier pendant
 * le développement. Chaque flag DOIT être gardé par `IS_DEV` au site
 * d'usage pour qu'un build de production soit physiquement incapable de
 * l'activer.
 *
 * Exemple d'usage :
 * ```ts
 * import { IS_DEV, kBypassAuth } from "@/lib/dev-flags";
 * if (IS_DEV && kBypassAuth) { ... }
 * ```
 *
 * Remettre à `false` avant tout merge sur `main`.
 */

export const IS_DEV = process.env.NODE_ENV !== "production";

/** Si `true`, court-circuite les écrans d'authentification au démarrage. */
export const kBypassAuth = false;

/** Si `true`, log toutes les requêtes API dans la console (debug only). */
export const kDebugApi = true;
