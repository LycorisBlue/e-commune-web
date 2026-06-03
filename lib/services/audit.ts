import "server-only";

import { apiServer } from "@/lib/api/client";
import { AUDIT_ENDPOINTS } from "@/lib/api/endpoints";
import { AuditLogSchema, type AuditLog } from "@/lib/models/audit-log";
import { z } from "zod";

export const auditService = {
  async list(
    params?: {
      user_id?: string;
      action?: string;
      entity_type?: string;
      entity_id?: string;
      from?: string;
      to?: string;
      page?: number;
      limit?: number;
    },
    token?: string,
  ): Promise<{ data: AuditLog[]; total: number; page: number; limit: number }> {
    const query: Record<string, string> = {};
    if (params?.user_id) query.user_id = params.user_id;
    if (params?.action) query.action = params.action;
    if (params?.entity_type) query.entity_type = params.entity_type;
    if (params?.entity_id) query.entity_id = params.entity_id;
    if (params?.from) query.from = params.from;
    if (params?.to) query.to = params.to;
    if (params?.page) query.page = String(params.page);
    if (params?.limit) query.limit = String(params.limit);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await apiServer.get(AUDIT_ENDPOINTS.list, { query, token });
    const rows = Array.isArray(raw.data) ? raw.data : [];
    return {
      data: z.array(AuditLogSchema).parse(rows),
      total: raw.total ?? rows.length,
      page: raw.page ?? 1,
      limit: raw.limit ?? rows.length,
    };
  },
};
