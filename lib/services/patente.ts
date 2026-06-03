import "server-only";

import { apiServer } from "@/lib/api/client";
import { PATENTE_ENDPOINTS } from "@/lib/api/endpoints";
import { RolePatenteSchema, type RolePatente } from "@/lib/models/role-patente";
import { z } from "zod";

export const patenteService = {
  async getRolesList(token?: string): Promise<RolePatente[]> {
    const { IS_DEV, kBypassAuth } = await import("@/lib/dev-flags");

    if (IS_DEV && kBypassAuth) {
      // Mock data
      const mockData: RolePatente[] = [
        {
          id: "PAT-2026-001",
          contribuableId: "C-001",
          montantPrincipal: 25000,
          penalite: 0,
          montantTotal: 25000,
          statut: "paye",
          dateEmission: new Date(Date.now() - 30 * 86400000).toISOString(),
          dateEcheance: new Date(Date.now() + 15 * 86400000).toISOString(),
        },
        {
          id: "PAT-2026-002",
          contribuableId: "C-002",
          montantPrincipal: 50000,
          penalite: 50000, // Majoration 100% Loi 2003-489
          montantTotal: 100000,
          statut: "en_attente",
          dateEmission: new Date(Date.now() - 90 * 86400000).toISOString(),
          dateEcheance: new Date(Date.now() - 60 * 86400000).toISOString(), // En retard
        },
        {
          id: "PAT-2026-003",
          contribuableId: "C-004",
          montantPrincipal: 15000,
          penalite: 0,
          montantTotal: 15000,
          statut: "en_attente",
          dateEmission: new Date(Date.now() - 5 * 86400000).toISOString(),
          dateEcheance: new Date(Date.now() + 25 * 86400000).toISOString(),
        },
      ];

      return z.array(RolePatenteSchema).parse(mockData);
    }

    const res = await apiServer.get<unknown>(PATENTE_ENDPOINTS.roles, { token });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rawRes = res as any;
    const data = rawRes.data || rawRes;
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mapped = (Array.isArray(data) ? data : []).map((r: any) => ({
      id: r.id || "temp-" + Math.random(),
      contribuableId: r.contribuable_id || "unknown",
      contribuableNom: r.contribuable_nom || undefined,
      montantPrincipal: Number(r.montant_principal) || 0,
      penalite: Number(r.penalite) || 0,
      montantTotal: (Number(r.montant_principal) || 0) + (Number(r.penalite) || 0),
      statut: r.statut || "en_attente",
      dateEmission: r.created_at || new Date().toISOString(),
      dateEcheance: r.echeance || new Date().toISOString(),
    }));

    return z.array(RolePatenteSchema).parse(mapped);
  },

  async generateRoles(): Promise<void> {
    const { IS_DEV, kBypassAuth } = await import("@/lib/dev-flags");
    if (IS_DEV && kBypassAuth) return;
    await apiServer.post<void>(PATENTE_ENDPOINTS.generate);
  }
};
