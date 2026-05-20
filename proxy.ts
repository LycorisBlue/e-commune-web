import { NextResponse, type NextRequest } from "next/server";

import { IS_DEV, kBypassAuth } from "@/lib/dev-flags";

/**
 * Middleware de session.
 *
 * Responsabilités :
 *   1. Décoder le JWT (sans vérification de signature) pour contrôler l'expiry.
 *   2. Si expiré et refresh token présent → appeler /auth/refresh et écrire
 *      les nouveaux cookies dans la réponse (seul contexte Next.js qui autorise
 *      l'écriture de cookies sans passer par une Server Action).
 *   3. Si aucune session valide sur route protégée → purger les cookies et
 *      rediriger vers /login.
 *   4. Sur /login avec session valide → rediriger vers /dashboard.
 *
 * Le refresh est géré ICI uniquement. client.ts ne tente plus jamais de
 * rafraîchir — cela évite le crash "Cookies can only be modified in a
 * Server Action or Route Handler" qui bloquait les Server Components.
 */

const ACCESS_COOKIE  = "app_access";
const REFRESH_COOKIE = "app_refresh";
const SESSION_COOKIE = "app_session";

const IS_PROD    = process.env.NODE_ENV === "production";
const API_BASE   = (process.env.API_BASE_URL ?? "http://localhost:3005/v1").replace(/\/+$/, "");

// Chemins publics (pas d'auth requise)
const PUBLIC_EXACT   = new Set(["/login", "/"]);
const PUBLIC_PREFIXES = ["/_next/", "/api/", "/favicon", "/uploads"];

function isPublic(pathname: string): boolean {
  return PUBLIC_EXACT.has(pathname) ||
    PUBLIC_PREFIXES.some(p => pathname.startsWith(p)) ||
    /\.\w+$/.test(pathname); // fichiers statiques
}

// ── JWT helpers ────────────────────────────────────────────────────────────────

function decodePayload(token: string): Record<string, unknown> | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    return JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return null;
  }
}

function isExpired(token: string): boolean {
  const payload = decodePayload(token);
  if (typeof payload?.exp !== "number") return true;
  return Date.now() / 1000 > payload.exp - 30; // 30 s de marge
}

// ── Refresh ────────────────────────────────────────────────────────────────────

async function callRefresh(
  refreshToken: string,
): Promise<{ access_token: string; refresh_token: string } | null> {
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    // L'API peut envelopper dans { data: { ... } } ou retourner à plat
    const d = data?.data ?? data;
    const access  = typeof d?.access_token  === "string" ? d.access_token  : null;
    const refresh = typeof d?.refresh_token === "string" ? d.refresh_token : refreshToken;
    return access ? { access_token: access, refresh_token: refresh } : null;
  } catch {
    return null;
  }
}

function cookieOpts(maxAge: number) {
  return { httpOnly: true, secure: IS_PROD, sameSite: "lax" as const, path: "/", maxAge };
}

// ── Middleware ─────────────────────────────────────────────────────────────────

export async function proxy(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl;
  const bypass = IS_DEV && kBypassAuth;

  if (isPublic(pathname)) {
    // Sur /login : si déjà authentifié (mock ou JWT valide), rediriger vers dashboard
    if (pathname === "/login") {
      if (bypass) {
        const session = req.cookies.get(SESSION_COOKIE)?.value;
        if (session) return redirectTo(req, "/dashboard");
      } else {
        const access = req.cookies.get(ACCESS_COOKIE)?.value;
        if (access && !isExpired(access)) {
          return redirectTo(req, "/dashboard");
        }
      }
    }
    return NextResponse.next();
  }

  // Mode mock : on accepte n'importe quel cookie de session, on n'essaie pas
  // de décoder un JWT (le mock-access-token n'en est pas un).
  if (bypass) {
    const session = req.cookies.get(SESSION_COOKIE)?.value;
    if (session) return NextResponse.next();
    return redirectTo(req, "/login");
  }

  const access  = req.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = req.cookies.get(REFRESH_COOKIE)?.value;

  // Token valide → laisser passer
  if (access && !isExpired(access)) {
    return NextResponse.next();
  }

  // Token expiré/absent → tenter le refresh
  if (refresh) {
    const newTokens = await callRefresh(refresh);
    if (newTokens) {
      const res = NextResponse.next();
      res.cookies.set(ACCESS_COOKIE,  newTokens.access_token,  cookieOpts(60 * 60));
      res.cookies.set(REFRESH_COOKIE, newTokens.refresh_token, cookieOpts(60 * 60 * 24 * 30));
      return res;
    }
  }

  // Aucune session valide → purger et rediriger vers login
  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search   = "";
  loginUrl.searchParams.set("redirect", pathname);
  const res = NextResponse.redirect(loginUrl);
  res.cookies.delete(ACCESS_COOKIE);
  res.cookies.delete(REFRESH_COOKIE);
  res.cookies.delete(SESSION_COOKIE);
  return res;
}

function redirectTo(req: NextRequest, pathname: string): NextResponse {
  const url = req.nextUrl.clone();
  url.pathname = pathname;
  url.search   = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
