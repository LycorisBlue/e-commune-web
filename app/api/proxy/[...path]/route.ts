import { NextResponse, type NextRequest } from "next/server";

import { API_BASE_URL } from "@/lib/api/endpoints";
import { getAccessToken } from "@/lib/auth/tokens";
import { refreshAccessToken } from "@/lib/auth/refresh";

/**
 * BFF proxy pour les appels authentifiés depuis les Client Components.
 *
 * Route catch-all : toute requête à `/api/proxy/<path>` est re-émise vers
 * `${API_BASE_URL}/<path>` avec :
 *   - le `Authorization: Bearer <access_token>` lu depuis le cookie HttpOnly,
 *   - une logique de refresh transparent en cas de 401 (un seul retry).
 *
 * Le client n'a JAMAIS accès aux tokens — c'est tout l'intérêt du pattern.
 */

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailers",
  "transfer-encoding",
  "upgrade",
  "host",
  "content-length",
]);

async function handle(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  const { path } = await context.params;
  const targetPath = "/" + path.join("/");
  const targetUrl = new URL(
    targetPath.replace(/^\//, ""),
    ensureTrailingSlash(API_BASE_URL),
  );

  // Forward query string
  for (const [key, value] of req.nextUrl.searchParams.entries()) {
    targetUrl.searchParams.set(key, value);
  }

  const body =
    req.method === "GET" || req.method === "HEAD"
      ? undefined
      : await req.arrayBuffer();

  const proxied = await forward(req, targetUrl, body);

  if (proxied.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      const retried = await forward(req, targetUrl, body);
      return retried;
    }
  }

  return proxied;
}

async function forward(
  req: NextRequest,
  targetUrl: URL,
  body: ArrayBuffer | undefined,
): Promise<NextResponse> {
  const headers = new Headers();

  for (const [name, value] of req.headers) {
    if (HOP_BY_HOP_HEADERS.has(name.toLowerCase())) continue;
    if (name.toLowerCase() === "cookie") continue;
    headers.set(name, value);
  }

  const accessToken = await getAccessToken();
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: body && body.byteLength > 0 ? body : undefined,
      cache: "no-store",
      redirect: "manual",
    });

    const responseHeaders = new Headers();
    for (const [name, value] of upstream.headers) {
      if (HOP_BY_HOP_HEADERS.has(name.toLowerCase())) continue;
      responseHeaders.set(name, value);
    }

    return new NextResponse(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json(
      { message: "Connexion au serveur impossible." },
      { status: 502 },
    );
  }
}

function ensureTrailingSlash(input: string): string {
  return input.endsWith("/") ? input : `${input}/`;
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
