import { redirect } from "next/navigation";
import { BanknoteIcon, UsersIcon, ShieldCheckIcon, ClockIcon, TrendingUpIcon, TrophyIcon, MedalIcon, PlusIcon } from "lucide-react";

import { KpiCard } from "@/components/ui/kpi-card";
import { RecoveryProgressBar } from "@/components/ui/recovery-progress-bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/auth/session";
import { ROUTES, getHomeRoute } from "@/lib/routes";
import { dashboardService } from "@/lib/services/dashboard";
import { typesTaxesService } from "@/lib/services/types-taxes";
import { ContribuableFormDialog } from "@/components/contribuables/contribuable-form-dialog";

const currencyFmt = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "XOF",
  maximumFractionDigits: 0,
});

const compactFmt = new Intl.NumberFormat("fr-FR", {
  notation: "compact",
  currency: "XOF",
  style: "currency",
  maximumFractionDigits: 0,
});

function rankBadge(rank: number) {
  if (rank === 1)
    return <TrophyIcon className="size-4 text-amber-500" aria-label="1er" />;
  if (rank === 2)
    return <MedalIcon className="size-4 text-slate-400" aria-label="2ème" />;
  if (rank === 3)
    return <MedalIcon className="size-4 text-amber-700" aria-label="3ème" />;
  return (
    <span className="text-xs font-mono text-muted-foreground w-4 text-center">
      {rank}
    </span>
  );
}

export default async function DashboardPage() {
  const session = await getSession();
  if (!session || !(["maire", "dgs"] as string[]).includes(session.user.role ?? "")) {
    redirect(session ? getHomeRoute(session.user.role) : ROUTES.login);
  }

  const [kpis, evolution, parAgent, taxes] = await Promise.all([
    dashboardService.getDashboardKpis(),
    dashboardService.getEvolution(14),
    dashboardService.getParAgent(),
    typesTaxesService.list(),
  ]);

  const maxEvo = Math.max(...evolution.map((e) => e.total), 1);
  const avgEvo =
    evolution.length > 0
      ? evolution.reduce((s, e) => s + e.total, 0) / evolution.length
      : 0;

  // Compute daily trend: compare yesterday vs day-before
  const todayTotal = evolution.length >= 1 ? evolution[evolution.length - 1].total : 0;
  const yesterdayTotal = evolution.length >= 2 ? evolution[evolution.length - 2].total : 0;
  const dailyTrend =
    yesterdayTotal > 0
      ? Math.round(((todayTotal - yesterdayTotal) / yesterdayTotal) * 100)
      : undefined;

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tableau de bord</h1>
          <p className="text-sm text-muted-foreground">
            Vue d&apos;ensemble de l&apos;activité fiscale de la Mairie.
          </p>
        </div>
        <ContribuableFormDialog
          availableTaxes={taxes}
          trigger={
            <Button className="gap-1.5 shrink-0">
              <PlusIcon size={16} />
              Nouveau contribuable
            </Button>
          }
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Recettes du jour"
          value={currencyFmt.format(kpis.recettesDuJour)}
          icon={BanknoteIcon}
          description="Total encaissé aujourd'hui"
          trend={dailyTrend}
        />
        <KpiCard
          title="Contribuables"
          value={kpis.contribuablesRecenses.toLocaleString("fr-FR")}
          icon={UsersIcon}
          description="Total recensés"
        />
        <KpiCard
          title="Agents actifs"
          value={kpis.nbAgents.toLocaleString("fr-FR")}
          icon={ShieldCheckIcon}
          description="Sur le terrain"
        />
        <KpiCard
          title="En attente"
          value={kpis.nbEnAttenteValidation.toLocaleString("fr-FR")}
          icon={ClockIcon}
          description={
            kpis.nbEnAttenteValidation > 0
              ? "À valider par le régisseur"
              : "Tous les encaissements sont validés"
          }
        />
      </div>

      <RecoveryProgressBar
        percentage={kpis.tauxRecouvrement}
        objectif={kpis.objectifMensuel}
      />

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Évolution 14 jours — prend 3 colonnes */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUpIcon size={16} className="text-muted-foreground" />
              Évolution des recettes (14 jours)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {/* Chart area */}
              <div className="flex items-end gap-[3px] h-36">
                {/* Y axis labels */}
                <div className="flex flex-col justify-between h-full pr-2 pb-5 shrink-0">
                  <span className="text-[9px] text-muted-foreground tabular-nums leading-none">
                    {compactFmt.format(maxEvo)}
                  </span>
                  <span className="text-[9px] text-muted-foreground tabular-nums leading-none">
                    {compactFmt.format(maxEvo / 2)}
                  </span>
                  <span className="text-[9px] text-muted-foreground tabular-nums leading-none">
                    0
                  </span>
                </div>

                {evolution.map((point) => {
                  const height = (point.total / maxEvo) * 100;
                  const isLatest =
                    point.jour === evolution[evolution.length - 1].jour;
                  return (
                    <div
                      key={point.jour}
                      className="flex-1 flex flex-col items-center gap-1 min-w-0 group relative"
                    >
                      {/* Tooltip */}
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
                        <span className="inline-block rounded bg-foreground px-2 py-0.5 text-[10px] text-background whitespace-nowrap">
                          {point.jour} — {currencyFmt.format(point.total)}
                        </span>
                      </div>
                      <div
                        className={`w-full rounded-t-sm transition-all group-hover:brightness-110 ${
                          isLatest
                            ? "bg-primary"
                            : point.total >= avgEvo
                              ? "bg-primary/60"
                              : "bg-primary/30"
                        }`}
                        style={{ height: `${Math.max(height, 2)}%` }}
                      />
                      <span className="text-[9px] text-muted-foreground">
                        {new Date(point.jour + "T00:00:00").toLocaleDateString(
                          "fr-FR",
                          { day: "2-digit", month: "short" }
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Average reference line */}
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground px-8">
                <span className="h-px flex-1 border-t border-dashed border-muted-foreground/40" />
                <span>Moy: {currencyFmt.format(avgEvo)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top agents — prend 2 colonnes */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ShieldCheckIcon size={16} className="text-muted-foreground" />
              Collecte par agent
            </CardTitle>
          </CardHeader>
          <CardContent>
            {parAgent.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Aucune collecte pour le moment.
              </p>
            ) : (
              <div className="space-y-4">
                {parAgent.slice(0, 7).map((item, i) => {
                  const maxAmount = Math.max(
                    ...parAgent.map((a) => a.total_encaisse),
                    1
                  );
                  const barWidth = (item.total_encaisse / maxAmount) * 100;
                  return (
                    <div key={item.agent_id ?? i} className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        {rankBadge(i + 1)}
                        <span className="text-sm font-medium truncate flex-1">
                          {item.agent}
                        </span>
                        <span className="text-sm font-semibold tabular-nums">
                          {currencyFmt.format(item.total_encaisse)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all"
                            style={{
                              width: `${Math.max(barWidth, 2)}%`,
                            }}
                          />
                        </div>
                        <span className="text-[10px] text-muted-foreground tabular-nums w-8 text-right">
                          {item.nb_encaissements} enc.
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
