import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  FileDown,
  XCircle,
} from "lucide-react";
import Link from "next/link";

import { EncaissementsExportButton } from "@/components/encaissements/encaissements-export-button";
import { EncaissementsFilters } from "@/components/encaissements/encaissements-filters";
import { EncaissementsTable } from "@/components/encaissements/encaissements-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getAccessToken } from "@/lib/auth/tokens";
import { cached } from "@/lib/cache/server";
import {
  computeDateRange,
  PERIODE_LABELS,
  type Periode,
} from "@/lib/date-range";
import { ROUTES } from "@/lib/routes";
import { agentsService } from "@/lib/services/agents";
import { encaissementsService } from "@/lib/services/encaissements";
import { fcfa } from "@/lib/utils";

const PAGE_SIZE = 30;

const getEnc = cached(
  (
    token: string,
    from: string,
    to: string,
    statut?: string,
    contribuableId?: string,
    agentId?: string,
    page?: number,
  ) =>
    encaissementsService.getEncaissements(
      { from, to, statut, contribuableId, agentId, page, limit: PAGE_SIZE },
      token,
    ),
  { key: ["encaissements", "list"], tags: ["encaissements_list"], ttl: 15 },
);

const getAgents = cached(
  (token: string) => agentsService.list({ limit: 100 }, token),
  { key: ["agents", "list-enc"], tags: ["agents_list"], ttl: 120 },
);

interface PageProps {
  searchParams: Promise<{
    periode?: string;
    from?: string;
    to?: string;
    tab?: string;
    page?: string;
    contribuable_id?: string;
    contribuable_nom?: string;
    agent_id?: string;
    agent_nom?: string;
  }>;
}

export default async function EncaissementsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const periode = (sp.periode as Periode) || "jour";
  const { from, to } = computeDateRange(periode, sp.from, sp.to);
  const tab = sp.tab && sp.tab !== "all" ? sp.tab : undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const token = await getAccessToken();
  const contribuableId = sp.contribuable_id || undefined;
  const contribuableNom = sp.contribuable_nom || undefined;
  const agentId = sp.agent_id || undefined;
  const agentNom = sp.agent_nom || undefined;

  const [
    { data: enc, total },
    provisoireRes,
    valideRes,
    rejeteRes,
    agentsRes,
  ] = await Promise.all([
    getEnc(token ?? "", from, to, tab, contribuableId, agentId, page),
    encaissementsService.getEncaissements({
      from,
      to,
      statut: "provisoire",
      contribuableId,
      agentId,
      page: 1,
      limit: 1,
    }),
    encaissementsService.getEncaissements({
      from,
      to,
      statut: "valide",
      contribuableId,
      agentId,
      page: 1,
      limit: 1,
    }),
    encaissementsService.getEncaissements({
      from,
      to,
      statut: "rejete",
      contribuableId,
      agentId,
      page: 1,
      limit: 1,
    }),
    getAgents(token ?? "").catch(() => ({ data: [], total: 0, page: 1, limit: 100 })),
  ]);

  const totalPeriode =
    valideRes.data.reduce((a, b) => a + b.montant, 0) +
    provisoireRes.data.reduce((a, b) => a + b.montant, 0);

  const tabs = [
    { id: "provisoire", label: "En attente", count: provisoireRes.total },
    { id: "valide", label: "Validés", count: valideRes.total },
    { id: "rejete", label: "Rejetés", count: rejeteRes.total },
    {
      id: "all",
      label: "Tous",
      count: provisoireRes.total + valideRes.total + rejeteRes.total,
    },
  ];

  const kpiTitle = [
    contribuableNom,
    agentNom,
    PERIODE_LABELS[periode],
  ]
    .filter(Boolean)
    .join(" · ");

  const agents = agentsRes.data
    .filter((a) => a.role === "agent_collecteur")
    .map((a) => ({
      id: a.id,
      nom: a.nom,
      prenom: a.prenom,
      role: a.role,
    }));

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Encaissements
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Validation, suivi et rapprochement comptable
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <EncaissementsExportButton from={from} to={to} />
          <Button asChild size="sm" className="gap-1.5">
            <Link href={ROUTES.exportSigcot}>
              <FileDown aria-hidden="true" className="size-3.5" />
              Export SIGCOT
            </Link>
          </Button>
        </div>
      </header>

      {/* Filtres — en haut de page, s'appliquent aux KPIs et au tableau */}
      <EncaissementsFilters
        agents={agents}
        periode={periode}
        from={from}
        to={to}
        agentId={agentId}
        agentNom={agentNom}
        contribuableId={contribuableId}
        contribuableNom={contribuableNom}
      />

      <section
        aria-label={kpiTitle}
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <Card className="gap-3 py-5">
          <CardContent className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted-foreground truncate">
              {kpiTitle || `Total — ${PERIODE_LABELS[periode]}`}
            </span>
            <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Coins className="size-[15px]" aria-hidden="true" />
            </span>
          </CardContent>
          <CardContent>
            <div className="text-[28px] font-bold tracking-tight text-foreground">
              {fcfa(totalPeriode)}
            </div>
            {periode !== "jour" && (
              <div className="mt-1 font-mono text-xs text-muted-foreground">
                {from} → {to}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="gap-3 border-l-[3px] border-l-warning py-5">
          <CardContent className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted-foreground">
              Provisoires
            </span>
            <AlertTriangle aria-hidden="true" className="size-[15px] text-warning-foreground" />
          </CardContent>
          <CardContent>
            <div className="text-[28px] font-bold tracking-tight text-warning-foreground">
              {provisoireRes.total}
            </div>
            <div className="mt-1 font-mono text-xs text-muted-foreground">à valider</div>
          </CardContent>
        </Card>

        <Card className="gap-3 border-l-[3px] border-l-success py-5">
          <CardContent className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted-foreground">Validés</span>
            <CheckCircle2 aria-hidden="true" className="size-[15px] text-success" />
          </CardContent>
          <CardContent>
            <div className="text-[28px] font-bold tracking-tight text-success">
              {valideRes.total}
            </div>
          </CardContent>
        </Card>

        <Card className="gap-3 border-l-[3px] border-l-destructive py-5">
          <CardContent className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted-foreground">Rejetés</span>
            <XCircle aria-hidden="true" className="size-[15px] text-destructive" />
          </CardContent>
          <CardContent>
            <div className="text-[28px] font-bold tracking-tight text-destructive">
              {rejeteRes.total}
            </div>
          </CardContent>
        </Card>
      </section>

      <EncaissementsTable
        encaissements={enc}
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
        from={from}
        to={to}
        periode={periode}
        activeTab={sp.tab || "all"}
        tabs={tabs}
        contribuableId={contribuableId}
        contribuableNom={contribuableNom}
        agentId={agentId}
        agentNom={agentNom}
      />
    </div>
  );
}
