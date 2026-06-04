import "server-only";

import { ApiException, getErrorMessage } from "./exceptions";
import { apiLogger } from "./logger";
import { API_BASE_URL, API_TIMEOUT_MS, AUTH_PUBLIC_PATHS } from "./endpoints";
import { getAccessToken } from "@/lib/auth/tokens";

/**
 * Client HTTP **server-only**.
 *
 * À utiliser dans :
 *   - Server Components (pages, layouts)
 *   - Server Actions (`"use server"`)
 *   - Route Handlers (`app/api/.../route.ts`)
 *
 * Pour les appels depuis un Client Component, passer par `apiBrowser`
 * (qui route via `/api/proxy/*`).
 *
 * Lit l'access token directement depuis le cookie HttpOnly côté serveur,
 * et injecte automatiquement `Authorization: Bearer <token>`.
 */

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}

export interface RequestOptions {
  method?: HttpMethod;
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Désactive l'envoi du `Authorization` header. Défaut : `false`. */
  skipAuth?: boolean;
  /**
   * Token JWT à injecter directement.
   * À utiliser quand on est dans un scope `unstable_cache` où `cookies()` est interdit.
   * Si absent, le token est lu depuis le cookie HttpOnly via `getAccessToken()`.
   */
  token?: string;
  /** Override du `cache` de fetch. Défaut : `"no-store"`. */
  cache?: RequestCache;
  /** Tags de cache Next (compat avec `revalidateTag`). */
  next?: { revalidate?: number | false; tags?: string[] };
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const url = buildUrl(path, options.query);
  const method: HttpMethod = options.method ?? "GET";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(options.headers ?? {}),
  };

  const isPublic =
    options.skipAuth === true || AUTH_PUBLIC_PATHS.has(path);
  if (!isPublic) {
    const token = options.token ?? await getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  const signal = mergeSignals(controller.signal, options.signal);

  apiLogger.request(method, url, options.body);
  const start = performance.now();

  try {
    const res = await fetch(url, {
      method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal,
      cache: options.cache ?? (options.next ? undefined : "no-store"),
      next: options.next,
    });

    const duration = Math.round(performance.now() - start);
    const payload = await safeParseJson(res);
    apiLogger.response(method, url, res.status, duration);

    if (!res.ok) {
      throw new ApiException(getErrorMessage(res.status, payload), res.status, {
        errors: extractErrors(payload),
        payload,
      });
    }

    return (payload ?? {}) as ApiResponse<T>;
  } catch (err) {
    apiLogger.error(method, url, err);
    if (err instanceof ApiException) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiException(getErrorMessage(0, null), 0);
    }
    throw new ApiException(getErrorMessage(0, null), 0, { payload: err });
  } finally {
    clearTimeout(timeoutId);
  }
}

export const apiServer = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "DELETE" }),
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
  const url = new URL(normalizedPath, ensureTrailingSlash(API_BASE_URL));
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null) continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

function ensureTrailingSlash(input: string): string {
  return input.endsWith("/") ? input : `${input}/`;
}

async function safeParseJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function mergeSignals(a: AbortSignal, b?: AbortSignal): AbortSignal {
  if (!b) return a;
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  a.addEventListener("abort", onAbort);
  b.addEventListener("abort", onAbort);
  return controller.signal;
}

function extractErrors(payload: unknown): Record<string, string[]> | null {
  if (
    payload &&
    typeof payload === "object" &&
    "errors" in payload &&
    payload.errors &&
    typeof payload.errors === "object"
  ) {
    return payload.errors as Record<string, string[]>;
  }
  return null;
}
