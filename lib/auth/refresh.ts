import "server-only";

import { API_BASE_URL, AUTH_ENDPOINTS } from "@/lib/api/endpoints";

import { getRefreshToken, setTokens, clearTokens } from "./tokens";

/**
 * Refresh server-side de l'access token.
 *
 * Sérialisé : si plusieurs requêtes 401 arrivent en parallèle, une seule
 * tentative de refresh est faite, les autres attendent le résultat.
 *
 * Retourne `true` si le refresh a réussi (les nouveaux cookies sont set),
 * `false` sinon (les cookies sont purgés et l'appelant doit gérer la session
 * comme expirée).
 */

let inflight: Promise<boolean> | null = null;

export async function refreshAccessToken(): Promise<boolean> {
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const refreshToken = await getRefreshToken();
      if (!refreshToken) return false;

      const url = new URL(
        AUTH_ENDPOINTS.refresh,
        ensureTrailingSlash(API_BASE_URL),
      ).toString();

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
        cache: "no-store",
      });

      if (!res.ok) {
        await clearTokens().catch(() => {});
        return false;
      }

      const payload = (await res.json().catch(() => null)) as
        | { data?: { access_token?: string; refresh_token?: string } }
        | { access_token?: string; refresh_token?: string }
        | null;

      const data =
        (payload as { data?: Record<string, unknown> } | null)?.data ??
        (payload as Record<string, unknown> | null);

      const newAccess =
        typeof data?.access_token === "string" ? data.access_token : null;
      const newRefresh =
        typeof data?.refresh_token === "string"
          ? data.refresh_token
          : refreshToken;

      if (!newAccess) {
        await clearTokens().catch(() => {});
        return false;
      }

      try {
        await setTokens({ accessToken: newAccess, refreshToken: newRefresh });
        return true;
      } catch {
        // Cookie writes forbidden outside Server Actions (Server Component context).
        // Token refreshed but couldn't be persisted — caller gets 401.
        return false;
      }
    } catch {
      await clearTokens().catch(() => {});
      return false;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

function ensureTrailingSlash(input: string): string {
  return input.endsWith("/") ? input : `${input}/`;
}
