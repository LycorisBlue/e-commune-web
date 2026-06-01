import "server-only";

import { apiServer } from "@/lib/api/client";
import { ENCAISSEMENT_ENDPOINTS } from "@/lib/api/endpoints";
import { EncaissementSchema, type Encaissement } from "@/lib/models/encaissement";
import { RapprochementSchema, type Rapprochement } from "@/lib/models/rapprochement";
import { z } from "zod";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow(e: any): Encaissement {
  return {
    id: e.id ?? "tmp-" + Math.random(),
    date: e.date_encaissement ?? e.created_at ?? new Date().toISOString(),
    montant: Number(e.montant) || 0,
    agentId: e.agent_id ?? "unknown",
    agentName: [e.agent_nom, e.agent_prenom].filter(Boolean).join(" ") || "Agent",
    contribuableId: e.contribuable_id ?? "unknown",
    contribuableName: e.contribuable_nom ?? "Contribuable",
    iuc: e.iuc,
    statut: (["provisoire", "valide", "rejete"].includes(e.statut) ? e.statut : "valide") as Encaissement["statut"],
    provider: (["cash", "wave", "orange_money"].includes(e.provider) ? e.provider : "cash") as Encaissement["provider"],
    typeTaxeLibelle: e.type_taxe_libelle ?? null,
    pieceIdentiteUrl: e.piece_identite_url ?? null,
    validateurNom: e.validateur_nom ?? null,
    dateValidation: e.date_validation ?? null,
    motifRejet: e.motif_rejet ?? null,
    reference: e.reference,
  };
}

export const encaissementsService = {
  async getEncaissements(filters?: {
    from?: string;
    to?: string;
    date?: string;
    agentId?: string;
    contribuableId?: string;
    statut?: string;
    page?: number;
    limit?: number;
  }, token?: string): Promise<{ data: Encaissement[]; total: number; page: number; limit: number }> {
    const query: Record<string, string> = {};

    if (filters?.from) {
      query.from = filters.from.includes("T") ? filters.from : `${filters.from}T00:00:00Z`;
    } else if (filters?.date) {
      query.from = `${filters.date}T00:00:00Z`;
    }
    if (filters?.to) {
      query.to = filters.to.includes("T") ? filters.to : `${filters.to}T23:59:59Z`;
    } else if (filters?.date) {
      query.to = `${filters.date}T23:59:59Z`;
    }

    if (filters?.agentId)       query.agent_id = filters.agentId;
    if (filters?.contribuableId) query.contribuable_id = filters.contribuableId;
    if (filters?.statut)        query.statut = filters.statut;
    if (filters?.page)          query.page = String(filters.page);
    if (filters?.limit)         query.limit = String(filters.limit);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(ENCAISSEMENT_ENDPOINTS.list, { query, token });
    const rows = Array.isArray(raw) ? raw : (raw.data ?? []);
    const data = z.array(EncaissementSchema).parse(rows.map(mapRow));

    return {
      data,
      total: raw.total ?? data.length,
      page: raw.page ?? 1,
      limit: raw.limit ?? data.length,
    };
  },

  async getQueueValidation(page = 1, limit = 20): Promise<{ data: Encaissement[]; total: number; page: number; limit: number }> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(ENCAISSEMENT_ENDPOINTS.queueValidation, {
      query: { page: String(page), limit: String(limit) },
    });
    const rows = Array.isArray(raw.data) ? raw.data : [];
    return {
      data: z.array(EncaissementSchema).parse(rows.map(mapRow)),
      total: raw.total ?? rows.length,
      page: raw.page ?? 1,
      limit: raw.limit ?? rows.length,
    };
  },

  async getRapprochement(date?: string): Promise<Rapprochement> {
    const query: Record<string, string> = {};
    if (date) query.date = date;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(ENCAISSEMENT_ENDPOINTS.rapprochement, { query });
    return RapprochementSchema.parse(raw);
  },

  async valider(id: string): Promise<Encaissement> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res: any = await apiServer.patch(ENCAISSEMENT_ENDPOINTS.valider(id));
    return EncaissementSchema.parse(mapRow(res));
  },

  async rejeter(id: string, motif: string): Promise<Encaissement> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res: any = await apiServer.patch(ENCAISSEMENT_ENDPOINTS.rejeter(id), { motif });
    return EncaissementSchema.parse(mapRow(res));
  },

  async getRecu(id: string): Promise<unknown> {
    return apiServer.get<unknown>(ENCAISSEMENT_ENDPOINTS.recu(id));
  },
};
