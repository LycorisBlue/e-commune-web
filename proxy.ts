import { NextResponse, type NextRequest } from "next/server";

/**
 * Garde de session minimale pour les routes protégées.
 *
 * Ne valide PAS le JWT (la validation reste serveur-side, à l'appel API) —
 * vérifie uniquement la **présence** d'un cookie `app_access` ou `app_refresh`.
 * Si aucun n'existe : redirect vers `/login`.
 *
 * Inversement, sur `/login`, redirige vers `/dashboard` si l'utilisateur a
 * déjà une session (best-effort UX).
 *
 * Next.js 16 : "middleware" a été renommé "proxy" — même API, l'export doit
 * s'appeler `proxy` (ou être un default export) au lieu de `middleware`.
 * Le fichier doit s'appeler `proxy.ts` à la racine.
 */

const ACCESS_COOKIE = "app_access";
const REFRESH_COOKIE = "app_refresh";

const PROTECTED_PREFIXES = ["/dashboard", "/account"];
const AUTH_PREFIXES = ["/login"];

export function proxy(req: NextRequest): NextResponse {
  const { pathname } = req.nextUrl;

  const hasSession = Boolean(
    req.cookies.get(ACCESS_COOKIE)?.value ||
      req.cookies.get(REFRESH_COOKIE)?.value,
  );

  const isProtected = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  const isAuth = AUTH_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );

  if (isProtected && !hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  if (isAuth && hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match toutes les routes sauf :
     *   - /api/* (route handlers)
     *   - /_next/static, /_next/image (assets Next)
     *   - favicon.ico
     *   - fichiers de public/ (svg, png, ...)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
