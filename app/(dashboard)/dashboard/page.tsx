import {
  AlertTriangle,
  ArrowUp,
  Calendar,
  ChevronDown,
  ChevronRight,
  Coins,
  Download,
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
import { cached } from "@/lib/cache/server";
import { getSession } from "@/lib/auth/session";
import { ROUTES } from "@/lib/routes";
import { auditService } from "@/lib/services/audit";
import { dashboardService } from "@/lib/services/dashboard";
import { fcfa, formatDateTimeFr } from "@/lib/utils";

const getKpis = cached(() => dashboardService.getDashboardKpis(), {
  key: ["dashboard", "kpis"],
  tags: ["dashboard_kpis"],
  ttl: 60,
});

const getEvolution = cached((days: number) => dashboardService.getEvolution(days), {
  key: ["dashboard", "evolution"],
  tags: ["dashboard_kpis"],
  ttl: 60,
});

const getParAgent = cached(() => dashboardService.getParAgent(), {
  key: ["dashboard", "par-agent"],
  tags: ["dashboard_kpis"],
  ttl: 60,
});

const getParZone = cached(() => dashboardService.getParZone(), {
  key: ["dashboard", "par-zone"],
  tags: ["dashboard_kpis"],
  ttl: 60,
});

const getActivity = cached(() => auditService.list({ page: 1, limit: 5 }), {
  key: ["dashboard", "activity"],
  tags: ["audit_logs", "dashboard_kpis"],
  ttl: 30,
});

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
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatHm(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

function formatActionLabel(action: string): string {
  return action
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/^./, (s) => s.toUpperCase());
}

export default async function DashboardPage() {
  const session = await getSession();
  const greetingName =
    session?.user.lastname || session?.user.firstname || "";

  const today = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const [kpis, evolution, parAgent, parZone, activity] = await Promise.all([
    getKpis(),
    getEvolution(14),
    getParAgent(),
    getParZone(),
    getActivity(),
  ]);

  const totalZones = parZone.reduce((acc, z) => acc + z.total_encaisse, 0) || 1;
  const topAgents = [...parAgent]
    .sort((a, b) => b.total_encaisse - a.total_encaisse)
    .slice(0, 5);

  const evoData = evolution.map((p) => p.total);
  const evoLabels = evolution.map((p) => {
    const d = new Date(p.jour);
    return Number.isNaN(d.getTime())
      ? p.jour.slice(-2)
      : ["D", "L", "M", "M", "J", "V", "S"][d.getDay()];
  });

  const evoAvg = evoData.length
    ? Math.round(evoData.reduce((a, b) => a + b, 0) / evoData.length)
    : 0;

  const tauxPct = Math.round(kpis.tauxRecouvrement);
  const recettesMois = Math.round(
    (kpis.objectifMensuel * kpis.tauxRecouvrement) / 100,
  );

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Bonjour{greetingName ? `, ${greetingName}` : ""}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Voici l&apos;activité de Séguéla — {today}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Calendar className="size-3.5" aria-hidden="true" />
            Mai 2026
            <ChevronDown className="size-3" aria-hidden="true" />
          </Button>
          <Button size="sm" className="gap-1.5">
            <Download className="size-3.5" aria-hidden="true" />
            Exporter le rapport
          </Button>
        </div>
      </header>

      <section
        aria-label="Indicateurs clés"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {[
          {
            label: "Recettes du jour",
            value: fcfa(kpis.recettesDuJour).replace(" FCFA", ""),
            unit: "FCFA",
            Icon: Coins,
            delta: "Aujourd'hui",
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
            label: "Agents",
            value: String(kpis.nbAgents),
            Icon: Users,
            delta: "Équipe",
            hint: "Tous statuts",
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
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${deltaTone}`}
                  >
                    {k.deltaDir === "up" ? (
                      <ArrowUp className="size-3" aria-hidden="true" />
                    ) : null}
                    {k.delta}
                  </span>
                  <span className="text-[11px] text-muted-foreground/80">
                    {k.hint}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">
                  Taux de recouvrement
                </CardTitle>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Objectif mensuel : {fcfa(kpis.objectifMensuel)}
                </p>
              </div>
              <Badge variant="success" className="gap-1">
                <TrendingUp className="size-3" aria-hidden="true" />
                {tauxPct} %
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="mb-3 flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight text-primary">
                  {tauxPct} %
                </span>
                <span className="text-[13px] text-muted-foreground">
                  · {fcfa(recettesMois)} / {fcfa(kpis.objectifMensuel)}
                </span>
              </div>
              <div className="relative h-2.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.min(100, tauxPct)}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">
                  Évolution des recettes — 14 derniers jours
                </CardTitle>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Moyenne quotidienne : {fcfa(evoAvg)}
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
              Classement agents
            </CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Par montant collecté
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
                    <li
                      key={a.agent_id ?? i}
                      className="flex items-center gap-2.5"
                    >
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
                          {a.nb_encaissements} encaissements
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

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">
              Activité en direct
            </CardTitle>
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
                    `${a.user_prenom ?? ""} ${a.user_nom ?? ""}`.trim() ||
                    "Système";
                  return (
                    <li
                      key={a.id}
                      className={`flex items-center gap-3 py-2.5 ${
                        i < activity.data.length - 1
                          ? "border-b border-border"
                          : ""
                      }`}
                    >
                      <span
                        className="w-11 font-mono text-[11px] text-muted-foreground/80"
                        title={formatDateTimeFr(a.created_at)}
                      >
                        {formatHm(a.created_at)}
                      </span>
                      <span
                        className="size-2 shrink-0 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                      <p className="text-[13px]">
                        <strong className="font-semibold">{actor}</strong>{" "}
                        <span className="text-muted-foreground">
                          {formatActionLabel(a.action)}
                        </span>{" "}
                        <span className="text-muted-foreground">
                          · {a.entity_type}
                        </span>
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
            <CardTitle className="text-sm font-semibold">
              Répartition par zone
            </CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Recettes par zone de collecte
            </p>
          </CardHeader>
          <CardContent>
            {parZone.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Pas de données zone.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {parZone.map((z) => {
                  const pct = Math.round((z.total_encaisse / totalZones) * 100);
                  return (
                    <li key={z.zone ?? ""}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">
                          {z.zone ?? "—"}
                        </span>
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
