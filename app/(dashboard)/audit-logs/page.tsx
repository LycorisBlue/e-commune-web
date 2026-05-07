import { redirect } from "next/navigation";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ScrollTextIcon, ArrowLeftIcon, ArrowRightIcon } from "lucide-react";

import { auditService } from "@/lib/services/audit";
import { getSession } from "@/lib/auth/session";
import { ROUTES } from "@/lib/routes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const ACTION_LABELS: Record<string, string> = {
  validation_encaissement: "Validation",
  rejet_encaissement: "Rejet",
  creation_contribuable: "Recensement",
  modification_contribuable: "Modification",
  creation_compte_contribuable: "Création compte",
  creation_agent: "Nouvel agent",
  modification_agent: "Modif. agent",
  desactivation_agent: "Désactivation",
  reactivation_agent: "Réactivation",
  generation_roles_patente: "Génération rôles",
  modification_role_patente: "Modif. rôle",
};

const ENTITY_LABELS: Record<string, string> = {
  encaissement: "Encaissement",
  contribuable: "Contribuable",
  agent: "Agent",
  role_patente: "Rôle patente",
};

function formatDetails(details: unknown): string {
  if (!details) return "—";
  if (typeof details === "string") return details;
  try {
    const entries = Object.entries(details as Record<string, unknown>);
    if (entries.length === 0) return "—";
    return entries
      .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
      .join(" · ");
  } catch {
    return "—";
  }
}

export default async function AuditLogsPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await getSession();
  if (!session?.user?.role || !["maire", "dgs", "regisseur"].includes(session.user.role)) {
    redirect(ROUTES.dashboard);
  }

  const searchParams = await props.searchParams;
  const actionFilter = typeof searchParams.action === "string" ? searchParams.action : undefined;
  const entityFilter = typeof searchParams.entity_type === "string" ? searchParams.entity_type : undefined;
  const page = typeof searchParams.page === "string" ? parseInt(searchParams.page, 10) : 1;

  const { data: logs, total, page: currentPage, limit } = await auditService.list({
    action: actionFilter,
    entity_type: entityFilter,
    page,
    limit: 50,
  });

  function filterHref(params: Record<string, string | undefined>) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v) qs.set(k, v);
    }
    const str = qs.toString();
    return `${ROUTES.auditLogs}${str ? `?${str}` : ""}`;
  }

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Journal d&apos;audit</h1>
        <p className="text-sm text-muted-foreground">
          {total} événement{total > 1 ? "s" : ""} enregistré{total > 1 ? "s" : ""}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <a href={filterHref({ entity_type: undefined, action: undefined })}>
          <Badge
            variant={!entityFilter && !actionFilter ? "default" : "outline"}
            className="cursor-pointer hover:bg-muted transition-colors"
          >
            <ScrollTextIcon className="size-3 mr-1" />
            Tous
          </Badge>
        </a>
        {Object.entries(ACTION_LABELS).map(([key, label]) => {
          const isActive = actionFilter === key;
          return (
            <a key={key} href={filterHref({ action: isActive ? undefined : key, entity_type: undefined })}>
              <Badge
                variant={isActive ? "default" : "outline"}
                className="cursor-pointer hover:bg-muted transition-colors"
              >
                {label}
              </Badge>
            </a>
          );
        })}
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[140px]">Date</TableHead>
            <TableHead>Utilisateur</TableHead>
            <TableHead>Action</TableHead>
            <TableHead className="hidden sm:table-cell">Entité</TableHead>
            <TableHead className="hidden md:table-cell">Détails</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                Aucun événement trouvé.
              </TableCell>
            </TableRow>
          ) : (
            logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {format(new Date(log.created_at), "dd MMM HH:mm", { locale: fr })}
                </TableCell>
                <TableCell>
                  <span className="text-sm">
                    {log.user_nom ? `${log.user_nom} ${log.user_prenom ?? ""}`.trim() : "Système"}
                  </span>
                  {log.user_role && (
                    <Badge variant="outline" className="ml-1.5 text-xs">{log.user_role}</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">
                    {ACTION_LABELS[log.action] ?? log.action}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground hidden sm:table-cell">
                  {ENTITY_LABELS[log.entity_type] ?? log.entity_type}
                </TableCell>
                <TableCell className="text-muted-foreground max-w-[240px] truncate hidden md:table-cell">
                  {formatDetails(log.details)}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {total > limit && (
        <div className="flex items-center justify-center gap-3">
          {currentPage > 1 ? (
            <a href={filterHref({ action: actionFilter, entity_type: entityFilter, page: String(currentPage - 1) })}>
              <Button variant="outline" size="sm" className="gap-1.5">
                <ArrowLeftIcon className="size-3.5" />
                Précédent
              </Button>
            </a>
          ) : (
            <Button variant="outline" size="sm" disabled className="gap-1.5">
              <ArrowLeftIcon className="size-3.5" />
              Précédent
            </Button>
          )}
          <span className="text-sm text-muted-foreground">
            Page {currentPage} / {Math.ceil(total / limit)}
          </span>
          {currentPage * limit < total ? (
            <a href={filterHref({ action: actionFilter, entity_type: entityFilter, page: String(currentPage + 1) })}>
              <Button variant="outline" size="sm" className="gap-1.5">
                Suivant
                <ArrowRightIcon className="size-3.5" />
              </Button>
            </a>
          ) : (
            <Button variant="outline" size="sm" disabled className="gap-1.5">
              Suivant
              <ArrowRightIcon className="size-3.5" />
            </Button>
          )}
        </div>
      )}
    </main>
  );
}
