import {
  AlertTriangle,
  ArrowUp,
  ChevronRight,
  Coins,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DashboardFilters } from "@/components/dashboard/dashboard-filters";
import { EncaissementsExportButton } from "@/components/encaissements/encaissements-export-button";
import { cached } from "@/lib/cache/server";
import { getAccessToken } from "@/lib/auth/tokens";
import { getSession } from "@/lib/auth/session";
import {
  computeDateRange,
  PERIODE_LABELS,
  type Periode,
} from "@/lib/date-range";
import { ROUTES } from "@/lib/routes";
import { agentsService } from "@/lib/services/agents";
import { auditService } from "@/lib/services/audit";
import { dashboardService } from "@/lib/services/dashboard";
import { patenteService } from "@/lib/services/patente";
import { fcfa, formatDateTimeFr } from "@/lib/utils";

const getKpis = cached(
  (token: string, from: string, to: string, agentId?: string) =>
    dashboardService.getDashboardKpis(token, from, to, agentId),
  { key: ["dashboard", "kpis"], tags: ["dashboard_kpis"], ttl: 60 },
);

const getEvolution = cached(
  (token: string, from: string, to: string, agentId?: string) =>
    dashboardService.getEvolution(token, from, to, agentId),
  { key: ["dashboard", "evolution"], tags: ["dashboard_kpis"], ttl: 60 },
);

const getParAgent = cached(
  (token: string, from: string, to: string, agentId?: string) =>
    dashboardService.getParAgent(token, from, to, agentId),
  { key: ["dashboard", "par-agent"], tags: ["dashboard_kpis"], ttl: 60 },
);

const getParZone = cached(
  (token: string, from: string, to: string, agentId?: string) =>
    dashboardService.getParZone(token, from, to, agentId),
  { key: ["dashboard", "par-zone"], tags: ["dashboard_kpis"], ttl: 60 },
);

const getActivity = cached(
  (token: string) => auditService.list({ page: 1, limit: 5 }, token),
  { key: ["dashboard", "activity"], tags: ["audit_logs", "dashboard_kpis"], ttl: 30 },
);

const getPatenteRoles = cached(
  (token: string) => patenteService.getRolesList(token),
  { key: ["dashboard", "patente-roles"], tags: ["patente_roles"], ttl: 120 },
);

const AGENT_COLORS = [
  "var(--primary)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--warning)",
];

function Bars({ data, labels }: { data: number[]; labels: string[] }) {
  const max = Math.max(...data, 1);
  return (
    <div>
      <div className="relative flex h-[180px] items-end gap-1.5 pb-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 bottom-6">
          {[0, 0.33, 0.66, 1].map((p) => (
            <div
              key={p}
              className="absolute inset-x-0 border-t border-dashed border-border"
              style={{ top: `${p * 100}%` }}
            />
          ))}
        </div>
        {data.map((v, i) => (
          <div
            key={i}
            className="relative flex h-full flex-1 flex-col items-center"
          >
            <div className="flex h-full w-full items-end justify-center">
              <div
                className="w-full max-w-[18px] rounded-t-sm bg-primary/90"
                style={{ height: `${(v / max) * 100}%` }}
                aria-label={`${labels[i]} : ${v.toLocaleString("fr-FR")} FCFA`}
              />
            </div>
            <span className="absolute bottom-0 text-[10px] text-muted-foreground">
              {labels[i]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MoneyAvatar({ initials, color }: { initials: string; color: string }) {
  return (
    <span
      className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-primary-foreground"
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

function initialsOf(name: string): string {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

function formatHm(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

function formatActionLabel(action: string): string {
  return action.toLowerCase().replace(/_/g, " ").replace(/^./, (s) => s.toUpperCase());
}

interface PageProps {
  searchParams: Promise<{
    periode?: string;
    from?: string;
    to?: string;
    agent_id?: string;
    agent_nom?: string;
  }>;
}

export default async function DashboardPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const [session, token] = await Promise.all([getSession(), getAccessToken()]);
  const tk = token ?? "";

  const periode = (sp.periode as Periode) || "mois";
  const { from, to } = computeDateRange(periode, sp.from, sp.to);
  const agentId = sp.agent_id || undefined;
  const agentNom = sp.agent_nom || undefined;

  const greetingName = session?.user.lastname || session?.user.firstname || "";
  const today = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const fallbackKpis = {
    recettesDuJour: 0, tauxRecouvrement: 0, objectifMensuel: 0,
    contribuablesRecenses: 0, nbAgents: 0, nbEnAttenteValidation: 0,
  };

  const [kpis, evolution, parAgent, parZone, activity, agentsRes, patenteRoles] =
    await Promise.all([
      getKpis(tk, from, to, agentId).catch(() => fallbackKpis),
      getEvolution(tk, from, to, agentId).catch(() => []),
      getParAgent(tk, from, to, agentId).catch(() => []),
      getParZone(tk, from, to, agentId).catch(() => []),
      getActivity(tk).catch(() => ({ data: [], total: 0, page: 1, limit: 5 })),
      agentsService.list({ limit: 100 }, tk).catch(() => ({ data: [], total: 0, page: 1, limit: 100 })),
      getPatenteRoles(tk).catch(() => []),
    ]);

  const agents = agentsRes.data
    .filter((a) => a.role === "agent_collecteur")
    .map((a) => ({
      id: a.id,
      nom: a.nom,
      prenom: a.prenom,
      role: a.role,
    }));

  const totalZones = parZone.reduce((acc, z) => acc + z.total_encaisse, 0) || 1;
  const topAgents = [...parAgent].sort((a, b) => b.total_encaisse - a.total_encaisse).slice(0, 5);

  const evoData = evolution.map((p) => p.total);
  const evoLabels = evolution.map((p) => {
    const d = new Date(p.jour);
    return Number.isNaN(d.getTime())
      ? String(p.jour).slice(-2)
      : ["D", "L", "M", "M", "J", "V", "S"][d.getDay()];
  });

  const evoAvg = evoData.length
    ? Math.round(evoData.reduce((a, b) => a + b, 0) / evoData.length)
    : 0;

  const periodeLabel = PERIODE_LABELS[periode];

  const patenteTotal = patenteRoles.length;
  const patentePaye = patenteRoles.filter((r) => r.statut === "paye").length;
  const patentePayeMontant = patenteRoles
    .filter((r) => r.statut === "paye")
    .reduce((acc, r) => acc + r.montantTotal, 0);
  const patenteTauxPct = patenteTotal ? Math.round((patentePaye / patenteTotal) * 100) : 0;

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Bonjour{greetingName ? `, ${greetingName}` : ""}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Tableau de bord — {today}
            {agentNom ? (
              <span className="ml-1 font-medium text-primary">
                · {agentNom}
              </span>
            ) : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link href={`/encaissements?periode=${periode}${agentId ? `&agent_id=${agentId}&agent_nom=${encodeURIComponent(agentNom ?? "")}` : ""}`}>
              Voir les encaissements
            </Link>
          </Button>
          <EncaissementsExportButton from={from} to={to} />
        </div>
      </header>

      {/* Filtres */}
      <DashboardFilters
        agents={agents}
        periode={periode}
        from={from}
        to={to}
        agentId={agentId}
        agentNom={agentNom}
      />

      {/* KPIs */}
      <section
        aria-label="Indicateurs clés"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {[
          {
            label: `Recettes — ${periodeLabel}`,
            value: fcfa(kpis.recettesDuJour).replace(" FCFA", ""),
            unit: "FCFA",
            Icon: Coins,
            delta: `${from === to ? from : `${from} → ${to}`}`,
            deltaDir: "up" as const,
            hint: "Encaissements validés",
          },
          {
            label: "Contribuables recensés",
            value: kpis.contribuablesRecenses.toLocaleString("fr-FR"),
            Icon: UserCheck,
            delta: "Total",
            deltaDir: "up" as const,
            hint: "Registre actif",
          },
          {
            label: "Agents actifs",
            value: String(kpis.nbAgents),
            Icon: Users,
            delta: "Équipe",
            hint: "Agents collecteurs",
          },
          {
            label: "En attente validation",
            value: String(kpis.nbEnAttenteValidation),
            Icon: AlertTriangle,
            delta: "À traiter",
            deltaDir: "down" as const,
            hint: "Encaissements provisoires",
          },
        ].map((k) => {
          const Icon = k.Icon;
          const deltaTone =
            k.deltaDir === "up"
              ? "text-success"
              : k.deltaDir === "down"
                ? "text-destructive"
                : "text-muted-foreground";
          return (
            <Card key={k.label} className="gap-3 py-5">
              <CardHeader className="flex flex-row items-center justify-between">
                <span className="text-[13px] font-medium text-muted-foreground">
                  {k.label}
                </span>
                <span className="inline-flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Icon className="size-[15px]" aria-hidden="true" />
                </span>
              </CardHeader>
              <CardContent className="flex flex-col gap-2.5">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[28px] font-bold tracking-tight text-foreground">
                    {k.value}
                  </span>
                  {k.unit ? (
                    <span className="text-[13px] font-medium text-muted-foreground">
                      {k.unit}
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1 text-xs font-semibold ${deltaTone}`}>
                    {k.deltaDir === "up" ? <ArrowUp className="size-3" aria-hidden="true" /> : null}
                    {k.delta}
                  </span>
                  <span className="text-[11px] text-muted-foreground/80">{k.hint}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* Évolution + Classement agents */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">
                  Taux de recouvrement patente
                </CardTitle>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Exercice en cours — {patentePaye} / {patenteTotal} rôles payés
                </p>
              </div>
              <Badge variant={patenteTauxPct >= 50 ? "success" : "warning"} className="gap-1">
                <TrendingUp className="size-3" aria-hidden="true" />
                {patenteTauxPct} %
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="mb-3 flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight text-primary">
                  {patenteTauxPct} %
                </span>
                <span className="text-[13px] text-muted-foreground">
                  · {fcfa(patentePayeMontant)} encaissé
                </span>
              </div>
              <div className="relative h-2.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.min(100, patenteTauxPct)}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">
                  Évolution des recettes — {periodeLabel}
                  {agentNom ? ` · ${agentNom}` : ""}
                </CardTitle>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Moyenne journalière : {fcfa(evoAvg)}
                </p>
              </div>
            </CardHeader>
            <CardContent>
              {evoData.length === 0 ? (
                <p className="py-8 text-center text-xs text-muted-foreground">
                  Pas de données sur la période.
                </p>
              ) : (
                <Bars data={evoData} labels={evoLabels} />
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">
              {agentId ? "Détail agent" : "Classement agents"}
            </CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Par montant collecté — {periodeLabel}
            </p>
          </CardHeader>
          <CardContent>
            {topAgents.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Aucun encaissement sur la période.
              </p>
            ) : (
              <ol className="flex flex-col gap-3">
                {topAgents.map((a, i) => {
                  const name = a.agent ?? "—";
                  return (
                    <li key={a.agent_id ?? i} className="flex items-center gap-2.5">
                      <span
                        className={`w-5 text-center text-xs font-semibold ${
                          i < 3 ? "text-primary" : "text-muted-foreground/70"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <MoneyAvatar
                        initials={initialsOf(name)}
                        color={AGENT_COLORS[i % AGENT_COLORS.length]}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-medium text-foreground">
                          {name}
                        </div>
                        <div className="truncate text-[11px] text-muted-foreground">
                          {a.nb_encaissements} encaissement{a.nb_encaissements > 1 ? "s" : ""}
                        </div>
                      </div>
                      <span className="text-[13px] font-semibold text-foreground">
                        {fcfa(a.total_encaisse)}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Activité + Zones */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Activité en direct</CardTitle>
            <Button asChild variant="ghost" size="sm" className="gap-1">
              <Link href={ROUTES.auditLogs}>
                Voir le journal d&apos;audit
                <ChevronRight className="size-3" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {activity.data.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                Aucune activité récente.
              </p>
            ) : (
              <ul className="flex flex-col">
                {activity.data.map((a, i) => {
                  const actor =
                    `${a.user_prenom ?? ""} ${a.user_nom ?? ""}`.trim() || "Système";
                  return (
                    <li
                      key={a.id}
                      className={`flex items-center gap-3 py-2.5 ${
                        i < activity.data.length - 1 ? "border-b border-border" : ""
                      }`}
                    >
                      <span
                        className="w-11 font-mono text-[11px] text-muted-foreground/80"
                        title={formatDateTimeFr(a.created_at)}
                      >
                        {formatHm(a.created_at)}
                      </span>
                      <span className="size-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                      <p className="text-[13px]">
                        <strong className="font-semibold">{actor}</strong>{" "}
                        <span className="text-muted-foreground">{formatActionLabel(a.action)}</span>{" "}
                        <span className="text-muted-foreground">· {a.entity_type}</span>
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Répartition par zone</CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Recettes par zone — {periodeLabel}
            </p>
          </CardHeader>
          <CardContent>
            {parZone.length === 0 ? (
              <p className="text-xs text-muted-foreground">Pas de données zone.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {parZone.map((z) => {
                  const pct = Math.round((z.total_encaisse / totalZones) * 100);
                  return (
                    <li key={z.zone ?? ""}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">{z.zone ?? "—"}</span>
                        <span className="font-mono text-muted-foreground">
                          {fcfa(z.total_encaisse)} · {pct}%
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
