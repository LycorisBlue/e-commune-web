import "server-only";

import { apiServer } from "@/lib/api/client";
import { CONTRIBUABLE_ENDPOINTS } from "@/lib/api/endpoints";
import { ContribuableSchema, type Contribuable } from "@/lib/models/contribuable";
import { z } from "zod";

export interface GeoContribuable {
  id: string;
  nom: string;
  iuc: string;
  activite: string;
  zone: string;
  statut: "a_jour" | "en_retard";
  lat: number;
  lng: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow(c: any): Contribuable {
  return {
    id: c.id,
    iuc: c.iuc,
    nom: c.nom,
    nif_cni: c.nif_cni ?? null,
    telephone: c.telephone ?? null,
    type_activite: c.type_activite,
    zone: c.zone ?? null,
    photo_url: c.photo_url ?? null,
    agent_id: c.agent_id ?? null,
    agent_nom: c.agent_nom ?? null,
    agent_prenom: c.agent_prenom ?? null,
    user_id: c.user_id ?? null,
    localisation: c.localisation ?? null,
    types_taxes: c.types_taxes ?? [],
    created_at: c.created_at,
    updated_at: c.updated_at,
  };
}

export const contribuablesService = {
  async list(filters?: { search?: string; zone?: string; typeActivite?: string; page?: number; limit?: number }, token?: string): Promise<{
    data: Contribuable[];
    total: number;
    page: number;
    limit: number;
  }> {
    const query: Record<string, string> = {};
    if (filters?.search)       query.search = filters.search;
    if (filters?.zone)         query.zone = filters.zone;
    if (filters?.typeActivite) query.type_activite = filters.typeActivite;
    if (filters?.page)         query.page = String(filters.page);
    if (filters?.limit)        query.limit = String(filters.limit);

    const res = await apiServer.get<unknown>(CONTRIBUABLE_ENDPOINTS.list, { query, token });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = res as any;
    const rows = Array.isArray(raw) ? raw : (raw.data ?? []);
    const data = z.array(ContribuableSchema).parse(rows.map(mapRow));

    return { data, total: raw.total ?? data.length, page: raw.page ?? 1, limit: raw.limit ?? data.length };
  },

  async create(payload: {
    iuc?: string;
    nom: string;
    nif_cni?: string;
    telephone?: string;
    type_activite: string;
    zone?: string;
    type_taxe_ids?: string[];
  }): Promise<Contribuable> {
    const res = await apiServer.post<unknown>(CONTRIBUABLE_ENDPOINTS.create, payload);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return ContribuableSchema.parse(mapRow(res as any));
  },

  async getById(id: string): Promise<Contribuable> {
    const res = await apiServer.get<unknown>(CONTRIBUABLE_ENDPOINTS.getById(id));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return ContribuableSchema.parse(mapRow(res as any));
  },

  async getQr(id: string): Promise<{ token: string; iuc: string; contribuable: Contribuable }> {
    const res = await apiServer.get<unknown>(CONTRIBUABLE_ENDPOINTS.qr(id));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = res as any;
    return {
      token: raw.token,
      iuc: raw.iuc,
      contribuable: ContribuableSchema.parse(mapRow(raw.contribuable)),
    };
  },

  async getZones(token?: string): Promise<string[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(CONTRIBUABLE_ENDPOINTS.metaZones, { token });
    return (raw.data as string[]) ?? [];
  },

  async getActivites(token?: string): Promise<string[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(CONTRIBUABLE_ENDPOINTS.metaActivites, { token });
    return (raw.data as string[]) ?? [];
  },

  async getContribuablesGeo(token?: string): Promise<GeoContribuable[]> {
    const res = await apiServer.get<unknown>(CONTRIBUABLE_ENDPOINTS.map, { token });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = res as any;
    const fc = raw.data ?? raw;
    if (fc?.type === "FeatureCollection" && Array.isArray(fc.features)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return fc.features.map((f: any) => ({
        id: f.properties?.id ?? "tmp-" + Math.random(),
        nom: f.properties?.nom ?? "Inconnu",
        iuc: f.properties?.iuc ?? "",
        activite: f.properties?.type_activite ?? "",
        zone: f.properties?.zone ?? "",
        statut: f.properties?.statut_paiement === "vert" ? "a_jour" : "en_retard",
        lng: f.geometry?.coordinates?.[0] ?? 0,
        lat: f.geometry?.coordinates?.[1] ?? 0,
      }));
    }
    return [];
  },
};
