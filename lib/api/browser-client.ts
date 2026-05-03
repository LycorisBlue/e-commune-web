import { ApiException, getErrorMessage } from "./exceptions";
import { API_TIMEOUT_MS } from "./endpoints";

/**
 * Client HTTP **client-side** (browser uniquement).
 *
 * Ne parle JAMAIS directement au backend : route toutes les requêtes via
 * `/api/proxy/*` côté Next, qui injecte l'`Authorization` header depuis
 * le cookie HttpOnly côté serveur. Cela permet :
 *   - Aucun token exposé au JS
 *   - Refresh 401 transparent (géré côté proxy)
 *
 * Usage dans un Client Component :
 * ```ts
 * "use client";
 * import { apiBrowser } from "@/lib/api/browser-client";
 * const { data } = await apiBrowser.get<User[]>("/users");
 * ```
 */

export interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface BrowserRequestOptions {
  method?: HttpMethod;
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

async function request<T>(
  path: string,
  options: BrowserRequestOptions = {},
): Promise<ApiResponse<T>> {
  const proxyPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`/api/proxy${proxyPath}`, window.location.origin);

  if (options.query) {
    for (const [key, value] of Object.entries(options.query)) {
      if (value === undefined || value === null) continue;
      url.searchParams.set(key, String(value));
    }
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(options.headers ?? {}),
      },
      body:
        options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal ?? controller.signal,
      credentials: "same-origin",
    });

    const payload = await safeParseJson(res);

    if (!res.ok) {
      throw new ApiException(getErrorMessage(res.status, payload), res.status, {
        errors: extractErrors(payload),
        payload,
      });
    }

    return (payload ?? {}) as ApiResponse<T>;
  } catch (err) {
    if (err instanceof ApiException) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiException(getErrorMessage(0, null), 0);
    }
    throw new ApiException(getErrorMessage(0, null), 0, { payload: err });
  } finally {
    clearTimeout(timeoutId);
  }
}

export const apiBrowser = {
  get: <T>(path: string, options?: Omit<BrowserRequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: Omit<BrowserRequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: Omit<BrowserRequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<BrowserRequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: Omit<BrowserRequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "DELETE" }),
};

async function safeParseJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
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
