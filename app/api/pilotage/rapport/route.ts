import { NextRequest } from "next/server";

import { API_BASE_URL, PILOTAGE_ENDPOINTS } from "@/lib/api/endpoints";
import { getAccessToken } from "@/lib/auth/tokens";

// Télécharge le rapport (xlsx/pdf) via le token HttpOnly côté serveur, puis le renvoie au client.
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const format = sp.get("format") === "pdf" ? "pdf" : "xlsx";
  const annee = sp.get("annee");
  const token = await getAccessToken();

  const url = `${API_BASE_URL}${PILOTAGE_ENDPOINTS.rapport}?format=${format}${annee ? `&annee=${annee}` : ""}`;
  const upstream = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });

  if (!upstream.ok) {
    return new Response(JSON.stringify({ error: "Échec de génération du rapport" }), {
      status: upstream.status,
      headers: { "Content-Type": "application/json" },
    });
  }

  const buffer = await upstream.arrayBuffer();
  return new Response(buffer, {
    status: 200,
    headers: {
      "Content-Type": upstream.headers.get("content-type") || "application/octet-stream",
      "Content-Disposition": upstream.headers.get("content-disposition") || `attachment; filename="rapport.${format}"`,
    },
  });
}
