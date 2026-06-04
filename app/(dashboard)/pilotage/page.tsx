import { ArrowRight, Coins, Megaphone, Target, TrendingDown } from "lucide-react";
import Link from "next/link";

import { ProjectionGauge } from "@/components/pilotage/charts/projection-gauge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAccessToken } from "@/lib/auth/tokens";
import { cached } from "@/lib/cache/server";
import { STATUT_LABELS, STATUT_TONE } from "@/lib/models/pilotage";
import { ROUTES } from "@/lib/routes";
import { pilotageService } from "@/lib/services/pilotage";
import { fcfa } from "@/lib/utils";

const getSynthese = cached(
  (token: string) => pilotageService.synthese(token),
  { key: ["pilotage", "synthese"], tags: ["pilotage"], ttl: 120 },
);

export default async function PilotagePage() {
  const token = await getAccessToken();
  const s = await getSynthese(token ?? "").catch(() => null);

  if (!s) {
    return (
      <div className="p-6">
        <p className="rounded-md border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          Impossible de charger la synthèse. Vérifiez que l&apos;API est démarrée.
        </p>
      </div>
    );
  }

  const tone = STATUT_TONE[s.statut] ?? "secondary";
  const kpis = [
    { label: "Potentiel fiscal annuel", value: fcfa(s.potentiel_annuel), Icon: Target, hint: `Exercice ${s.periode.annee}` },
    { label: "Réalisé à ce jour", value: fcfa(s.realise), Icon: Coins, hint: `${Math.round(s.taux_realisation * 100)}% du potentiel` },
    { label: "Reste à recouvrer", value: fcfa(s.reste_a_recouvrer), Icon: TrendingDown, hint: "Sur le potentiel" },
    { label: "Manque à gagner projeté", value: fcfa(s.manque_a_gagner), Icon: Megaphone, hint: "Vs objectif, fin d'exercice" },
  ];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Pilotage fiscal prévisionnel</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Exercice {s.periode.annee} · {s.nb_contribuables} contribuables assujettis
          </p>
        </div>
        <Badge variant={tone} className="h-7 px-3 text-xs">{STATUT_LABELS[s.statut] ?? s.statut}</Badge>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.Icon;
          return (
            <Card key={k.label} className="gap-3 py-5">
              <CardHeader className="flex flex-row items-center justify-between">
                <span className="text-[13px] font-medium text-muted-foreground">{k.label}</span>
                <span className="inline-flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Icon className="size-[15px]" aria-hidden="true" />
                </span>
              </CardHeader>
              <CardContent className="flex flex-col gap-1.5">
                <span className="text-[22px] font-bold tracking-tight text-foreground">{k.value}</span>
                <span className="text-[11px] text-muted-foreground/80">{k.hint}</span>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[380px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Projection fin d&apos;exercice</CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">Atteinte de l&apos;objectif au rythme actuel</p>
          </CardHeader>
          <CardContent>
            <ProjectionGauge value={s.trajectoire.taux_projection} label="de l'objectif projeté" />
            <dl className="mt-4 grid grid-cols-2 gap-3 text-center">
              <div>
                <dt className="text-[11px] text-muted-foreground">Objectif</dt>
                <dd className="text-sm font-semibold text-foreground">{fcfa(s.objectif)}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted-foreground">Projection</dt>
                <dd className="text-sm font-semibold text-foreground">{fcfa(s.projection_fin_exercice)}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted-foreground">Rythme requis / jour</dt>
                <dd className="text-sm font-semibold text-foreground">{fcfa(s.trajectoire.rythme_requis_journalier)}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted-foreground">Date probable</dt>
                <dd className="text-sm font-semibold text-foreground">{s.date_probable_atteinte ?? "—"}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold">Zones à risque ({s.nb_zones_a_risque})</CardTitle>
              <Link href={ROUTES.pilotage.ecartsZone} className="inline-flex items-center gap-1 text-xs text-primary">
                Tous les écarts <ArrowRight className="size-3" aria-hidden="true" />
              </Link>
            </CardHeader>
            <CardContent>
              {s.zones_a_risque.length === 0 ? (
                <p className="text-xs text-muted-foreground">Aucune zone sous le seuil de risque.</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {s.zones_a_risque.map((z) => (
                    <li key={z.zone}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">{z.zone}</span>
                        <span className="font-mono text-muted-foreground">
                          {fcfa(z.manque_a_gagner)} manquants · {Math.round(z.taux_recouvrement * 100)}%
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-warning" style={{ width: `${Math.min(100, Math.round(z.taux_recouvrement * 100))}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Actions recommandées</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-2">
                {s.actions_recommandees.map((a, i) => (
                  <li key={i} className="flex gap-2 text-[13px] text-foreground">
                    <span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    {a}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
