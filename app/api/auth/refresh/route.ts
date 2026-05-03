import { NextResponse } from "next/server";

import { refreshAccessToken } from "@/lib/auth/refresh";

/**
 * Endpoint d'aide pour déclencher manuellement un refresh côté serveur.
 *
 * Pas indispensable au fonctionnement (le proxy gère le refresh automatique
 * sur 401), mais utile pour :
 *   - Un cron client qui veut prolonger la session avant expiry
 *   - Tests / debug
 *
 * À supprimer si vous ne l'utilisez pas.
 */
export async function POST(): Promise<NextResponse> {
  const ok = await refreshAccessToken();
  if (!ok) {
    return NextResponse.json(
      { message: "Session expirée" },
      { status: 401 },
    );
  }
  return NextResponse.json({ message: "OK" });
}
