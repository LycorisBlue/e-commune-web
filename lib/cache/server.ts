import "server-only";

import { unstable_cache, revalidateTag } from "next/cache";

/**
 * Cache server-side adossé à Next.
 *
 * Préfère `unstable_cache` + `revalidateTag` plutôt que de réinventer un
 * `CacheService` à la Flutter — c'est le mécanisme natif Next, mieux
 * intégré (revalidation, ISR, edge).
 *
 * Convention de tags : préfixer par domaine (`auth_*`, `users_*`, `cart_*`).
 *
 * Usage :
 * ```ts
 * import { cached, invalidate } from "@/lib/cache/server";
 * import { apiServer } from "@/lib/api/client";
 *
 * export const getUsers = cached(
 *   async () => (await apiServer.get<User[]>("/users")).data,
 *   { key: ["users", "list"], tags: ["users_list"], ttl: 300 },
 * );
 *
 * // Invalider après une mutation :
 * invalidate("users_list");
 * ```
 */

export interface CacheOptions {
  /** Identifiant unique pour le cache (ex: ["users", "list"]). */
  key: string[];
  /** Tags pour `revalidateTag`. */
  tags?: string[];
  /** TTL en secondes. `false` = pas de revalidation périodique. */
  ttl?: number | false;
}

export function cached<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  options: CacheOptions,
): (...args: TArgs) => Promise<TResult> {
  return unstable_cache(fn, options.key, {
    tags: options.tags,
    revalidate: options.ttl ?? false,
  });
}

/**
 * Invalide les entrées de cache portant un tag donné.
 *
 * Next 16 exige un profil de cache life en second argument. Par défaut on
 * utilise `"default"` ; passer `"max"` pour purger immédiatement, ou un
 * profil custom.
 */
export function invalidate(tag: string, profile: string = "default"): void {
  revalidateTag(tag, profile);
}
