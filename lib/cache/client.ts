"use client";

/**
 * Cache local côté client basé sur `localStorage`.
 *
 * ⚠️ Ne stocker AUCUNE donnée sensible ici (tokens, secrets...). C'est en
 * clair sur le device et accessible à tout script tiers (XSS).
 *
 * Réservé aux préférences UI non-critiques :
 *   - Filtre actif d'un tableau, dernière sélection d'un dropdown
 *   - Brouillon de formulaire
 *   - "Tour vu" pour cacher un onboarding
 *
 * Pour les tokens et la session, utiliser les cookies HttpOnly (server-only,
 * voir `lib/auth/tokens.ts` et `lib/auth/session.ts`).
 *
 * Convention de clés : préfixer par domaine pour pouvoir purger sélectivement.
 *   `prefs_*`, `draft_*`, `cache_*`
 */

const isClient = typeof window !== "undefined";

function safeGet(key: string): string | null {
  if (!isClient) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  if (!isClient) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // QuotaExceededError ou storage désactivé — ignorer silencieusement
  }
}

function safeRemove(key: string): void {
  if (!isClient) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* noop */
  }
}

export const clientCache = {
  getString(key: string): string | null {
    return safeGet(key);
  },

  setString(key: string, value: string): void {
    safeSet(key, value);
  },

  getJson<T>(key: string): T | null {
    const raw = safeGet(key);
    if (raw === null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  setJson<T>(key: string, value: T): void {
    safeSet(key, JSON.stringify(value));
  },

  /** Stocke une valeur avec un TTL (expiration paresseuse). */
  setWithTtl<T>(key: string, value: T, ttlMs: number): void {
    const wrapped = { v: value, exp: Date.now() + ttlMs };
    safeSet(key, JSON.stringify(wrapped));
  },

  getWithTtl<T>(key: string): T | null {
    const raw = safeGet(key);
    if (raw === null) return null;
    try {
      const wrapped = JSON.parse(raw) as { v: T; exp: number };
      if (typeof wrapped?.exp !== "number" || wrapped.exp <= Date.now()) {
        safeRemove(key);
        return null;
      }
      return wrapped.v;
    } catch {
      return null;
    }
  },

  remove(key: string): void {
    safeRemove(key);
  },

  clearByPrefix(prefix: string): number {
    if (!isClient) return 0;
    let count = 0;
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(prefix)) keysToRemove.push(k);
      }
      for (const k of keysToRemove) {
        window.localStorage.removeItem(k);
        count++;
      }
    } catch {
      /* noop */
    }
    return count;
  },
};
