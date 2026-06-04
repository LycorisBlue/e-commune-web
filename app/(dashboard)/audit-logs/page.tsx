import {
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAccessToken } from "@/lib/auth/tokens";
import { cached } from "@/lib/cache/server";
import { auditService } from "@/lib/services/audit";
import { formatDateTimeFr } from "@/lib/utils";

const PAGE_SIZE = 50;

const getAudit = cached(
  (token: string, page: number, action?: string) =>
    auditService.list({ page, limit: PAGE_SIZE, action }, token),
  { key: ["audit", "list"], tags: ["audit_logs"], ttl: 30 },
);

const ROLE_LABEL: Record<string, { label: string; tone: string }> = {
  maire: { label: "Maire", tone: "text-foreground" },
  dgs: { label: "DGS", tone: "text-foreground" },
  regisseur: { label: "Régisseur", tone: "text-primary" },
  agent_collecteur: { label: "Agent", tone: "text-primary/80" },
  contribuable: { label: "Contribuable", tone: "text-muted-foreground" },
};

function kindFromAction(action: string): "success" | "info" | "warning" {
  const a = action.toLowerCase();
  if (a.includes("reject") || a.includes("delete") || a.includes("deactivate"))
    return "warning";
  if (a.includes("valid") || a.includes("create") || a.includes("login"))
    return "success";
  return "info";
}

const KIND_CLASSES: Record<"success" | "info" | "warning", string> = {
  success: "bg-success/15 text-success",
  info: "bg-primary/10 text-primary",
  warning: "bg-warning/20 text-warning-foreground",
};

function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

interface PageProps {
  searchParams: Promise<{ page?: string; action?: string }>;
}

export default async function AuditLogsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const action = sp.action?.trim() || undefined;
  const token = await getAccessToken();

  const { data, total } = await getAudit(token ?? "", page, action);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Journal d&apos;audit
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Traçabilité complète — toutes les actions sont horodatées
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Filter aria-hidden="true" className="size-3.5" />
            Filtres
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Download aria-hidden="true" className="size-3.5" />
            Exporter le journal
          </Button>
        </div>
      </header>

      <Card className="gap-0 py-0">
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
          <span className="ml-auto text-xs text-muted-foreground">
            <strong className="text-foreground">{data.length}</strong> sur{" "}
            {total} entrées
          </span>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-44">Horodatage</TableHead>
              <TableHead>Acteur</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Entité</TableHead>
              <TableHead>IP</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  Aucune action sur cette période.
                </TableCell>
              </TableRow>
            ) : (
              data.map((a) => {
                const actor =
                  `${a.user_prenom ?? ""} ${a.user_nom ?? ""}`.trim() ||
                  "Système";
                const isSystem = !a.user_nom && !a.user_prenom;
                const rb = a.user_role
                  ? ROLE_LABEL[a.user_role] ?? {
                      label: a.user_role,
                      tone: "text-muted-foreground",
                    }
                  : { label: "Système", tone: "text-muted-foreground" };
                const kind = kindFromAction(a.action);
                return (
                  <TableRow key={a.id}>
                    <TableCell className="font-mono text-[11px] text-muted-foreground">
                      {formatDateTimeFr(a.created_at)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {isSystem ? (
                          <span
                            aria-hidden="true"
                            className="inline-flex size-6 items-center justify-center rounded-full bg-muted text-muted-foreground"
                          >
                            <Zap className="size-3" aria-hidden="true" />
                          </span>
                        ) : (
                          <span
                            aria-hidden="true"
                            className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground"
                          >
                            {initialsOf(actor)}
                          </span>
                        )}
                        <div>
                          <div className="text-xs font-medium text-foreground">
                            {actor}
                          </div>
                          <div
                            className={`text-[10px] font-semibold ${rb.tone}`}
                          >
                            {rb.label}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-block rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide ${KIND_CLASSES[kind]}`}
                      >
                        {a.action.toUpperCase()}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {a.entity_type}
                      {a.entity_id ? (
                        <span className="ml-1 font-mono text-[10px] text-muted-foreground/70">
                          #{a.entity_id.slice(0, 8)}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="font-mono text-[11px] text-muted-foreground/80">
                      {a.ip_address ?? "—"}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        <div className="flex items-center justify-between border-t border-border px-4 py-3">
          <span className="text-xs text-muted-foreground">
            Page {page} sur {totalPages} · {PAGE_SIZE} par page
          </span>
          <div className="flex gap-1">
            <Button
              asChild
              variant="outline"
              size="icon-sm"
              disabled={page <= 1}
            >
              <a href={`?page=${Math.max(1, page - 1)}`}>
                <ChevronLeft className="size-3.5" aria-hidden="true" />
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              size="icon-sm"
              disabled={page >= totalPages}
            >
              <a href={`?page=${Math.min(totalPages, page + 1)}`}>
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
