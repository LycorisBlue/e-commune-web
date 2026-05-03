import { IS_DEV, kDebugApi } from "@/lib/dev-flags";

/**
 * Logger HTTP debug-only.
 *
 * Format inspiré du `ApiLogger` Flutter — actif uniquement si
 * `process.env.NODE_ENV !== "production"` ET `kDebugApi === true`.
 * Les appels sont des no-op en prod (le bundler peut les éliminer).
 */

const ENABLED = IS_DEV && kDebugApi;

function log(line: string): void {
  if (!ENABLED) return;
  console.log(`[API] ${line}`);
}

export const apiLogger = {
  request(method: string, url: string, body?: unknown): void {
    if (!ENABLED) return;
    log("--------------------------------------------------");
    log("-- REQUEST");
    log(`-- ${method} ${url}`);
    if (body !== undefined) {
      const preview = previewBody(body);
      if (preview) log(`-- body: ${preview}`);
    }
  },

  response(method: string, url: string, status: number, durationMs: number): void {
    if (!ENABLED) return;
    log(`-- ${method} ${url} → ${status} (${durationMs}ms)`);
  },

  error(method: string, url: string, error: unknown): void {
    if (!ENABLED) return;
    const msg = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    log(`-- ${method} ${url} ✗ ${msg}`);
  },
};

function previewBody(body: unknown): string {
  try {
    const str = typeof body === "string" ? body : JSON.stringify(body);
    if (str.length <= 300) return str;
    return `${str.slice(0, 297)}...`;
  } catch {
    return "[unserializable]";
  }
}
