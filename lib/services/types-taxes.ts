import "server-only";

import { apiServer } from "@/lib/api/client";
import { TYPES_TAXES_ENDPOINTS } from "@/lib/api/endpoints";
import { TypeTaxeSchema, type TypeTaxe } from "@/lib/models/type-taxe";
import { z } from "zod";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow(t: any): TypeTaxe {
  return {
    id: t.id,
    code: t.code,
    libelle: t.libelle,
    montant: Number(t.montant),
    frequence: t.frequence,
    delai_paiement: t.delai_paiement != null ? Number(t.delai_paiement) : null,
    description: t.description ?? null,
    actif: Number(t.actif),
    created_at: t.created_at,
    updated_at: t.updated_at,
  };
}

export const typesTaxesService = {
  async list(includeInactif = false, token?: string): Promise<TypeTaxe[]> {
    const query = includeInactif ? { includeInactif: "true" } : {};
    const res = await apiServer.get<unknown>(TYPES_TAXES_ENDPOINTS.list, { query, token });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = res as any;
    const data = Array.isArray(raw) ? raw : (raw.data ?? []);
    return z.array(TypeTaxeSchema).parse(data.map(mapRow));
  },

  async getById(id: string): Promise<TypeTaxe> {
    const res = await apiServer.get<unknown>(TYPES_TAXES_ENDPOINTS.getById(id));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return TypeTaxeSchema.parse(mapRow(res as any));
  },

  async create(payload: {
    code: string;
    libelle: string;
    montant: number;
    frequence?: string;
    delai_paiement?: number | null;
    description?: string;
  }): Promise<TypeTaxe> {
    const res = await apiServer.post<unknown>(TYPES_TAXES_ENDPOINTS.create, payload);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return TypeTaxeSchema.parse(mapRow(res as any));
  },

  async update(id: string, payload: Partial<Omit<TypeTaxe, "id" | "code" | "created_at" | "updated_at">>): Promise<TypeTaxe> {
    const res = await apiServer.patch<unknown>(TYPES_TAXES_ENDPOINTS.update(id), payload);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return TypeTaxeSchema.parse(mapRow(res as any));
  },

  async deactivate(id: string): Promise<void> {
    await apiServer.delete(TYPES_TAXES_ENDPOINTS.deactivate(id));
  },
};
