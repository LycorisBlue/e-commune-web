import "server-only";

import { apiServer } from "@/lib/api/client";
import { OBJECTIFS_ENDPOINTS } from "@/lib/api/endpoints";
import { ObjectifSchema, type Objectif } from "@/lib/models/objectif";
import { z } from "zod";

export interface ObjectifPayload {
  portee: string;
  zone_nom?: string;
  type_taxe_id?: string;
  agent_id?: string;
  annee: number;
  periode?: string;
  montant_cible: number;
  taux_cible?: number | null;
}

export const objectifsService = {
  async list(token?: string, annee?: number): Promise<Objectif[]> {
    const query = annee ? { annee: String(annee) } : {};
    const raw = await apiServer.get<unknown>(OBJECTIFS_ENDPOINTS.list, { query, token });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data = (raw as any)?.data ?? [];
    return z.array(ObjectifSchema).parse(data);
  },

  async create(payload: ObjectifPayload, token?: string): Promise<Objectif> {
    const raw = await apiServer.post<unknown>(OBJECTIFS_ENDPOINTS.create, payload, { token });
    return ObjectifSchema.parse(raw);
  },

  async update(id: string, payload: Partial<ObjectifPayload>, token?: string): Promise<Objectif> {
    const raw = await apiServer.patch<unknown>(OBJECTIFS_ENDPOINTS.update(id), payload, { token });
    return ObjectifSchema.parse(raw);
  },

  async remove(id: string, token?: string): Promise<void> {
    await apiServer.delete(OBJECTIFS_ENDPOINTS.remove(id), { token });
  },
};
