"use client";

import { useMemo, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { CalendrierItem } from "@/lib/models/pilotage";
import { cn, fcfa, formatDateFr } from "@/lib/utils";

const MOIS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];
const JOURS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

const STATUT_TONE: Record<string, "success" | "warning" | "destructive" | "secondary"> = {
  a_venir: "secondary", en_cours: "warning", en_penalite: "destructive", permanent: "secondary",
};
const STATUT_LABEL: Record<string, string> = {
  a_venir: "À venir", en_cours: "En cours", en_penalite: "Pénalité", permanent: "Permanent",
};
const PILL_CLASS: Record<string, string> = {
  en_penalite: "bg-destructive/10 text-destructive",
  en_cours: "bg-warning/15 text-warning-foreground",
  a_venir: "bg-primary/10 text-primary",
  permanent: "bg-secondary text-secondary-foreground",
};
const FILTRES_STATUT = ["a_venir", "en_cours", "en_penalite"] as const;

type Dated = CalendrierItem & { echeance: string };
const dayOf = (iso: string) => Number(iso.slice(8, 10));
const monthOf = (iso: string) => Number(iso.slice(5, 7));

const selectCls =
  "h-8 rounded-sm border border-input bg-card px-2.5 text-[13px] text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function CalendrierBoard({ items, annee }: { items: CalendrierItem[]; annee: number }) {
  const now = new Date();
  const todayDay =
    now.getFullYear() === annee ? now.getDate() : null;
  const todayMonth = now.getFullYear() === annee ? now.getMonth() + 1 : 1;

  const [month, setMonth] = useState<number>(todayMonth);
  const [taxe, setTaxe] = useState<string>("all");
  const [statut, setStatut] = useState<string>("all");

  const taxes = useMemo(() => {
    const seen = new Map<string, string>();
    for (const i of items) if (!seen.has(i.type_taxe_id)) seen.set(i.type_taxe_id, i.type_taxe);
    return [...seen.entries()];
  }, [items]);

  const matches = (i: CalendrierItem) =>
    (taxe === "all" || i.type_taxe_id === taxe) &&
    (statut === "all" || i.statut === statut);

  const dated = items.filter((i): i is Dated => Boolean(i.echeance));
  const permanents = items.filter(
    (i) => !i.echeance && (taxe === "all" || i.type_taxe_id === taxe) && statut === "all",
  );

  const byDay = useMemo(() => {
    const map = new Map<number, Dated[]>();
    for (const i of dated) {
      if (monthOf(i.echeance) !== month || !matches(i)) continue;
      const d = dayOf(i.echeance);
      const arr = map.get(d) ?? [];
      arr.push(i);
      map.set(d, arr);
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dated, month, taxe, statut]);

  const monthEcheances = useMemo(
    () =>
      [...byDay.entries()]
        .sort((a, b) => a[0] - b[0])
        .flatMap(([, arr]) => arr),
    [byDay],
  );

  const daysInMonth = new Date(Date.UTC(annee, month, 0)).getUTCDate();
  const firstWeekday = (new Date(Date.UTC(annee, month - 1, 1)).getUTCDay() + 6) % 7;
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="flex flex-col gap-6">
      {/* Barre de filtres */}
      <Card className="flex-row flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
        <div className="flex items-center gap-1">
          <Button
            type="button" variant="outline" size="icon-sm"
            onClick={() => setMonth((m) => Math.max(1, m - 1))}
            disabled={month === 1} aria-label="Mois précédent"
          >
            <ChevronLeftIcon />
          </Button>
          <span className="min-w-[140px] text-center font-display text-[15px] font-semibold text-foreground">
            {MOIS[month - 1]} {annee}
          </span>
          <Button
            type="button" variant="outline" size="icon-sm"
            onClick={() => setMonth((m) => Math.min(12, m + 1))}
            disabled={month === 12} aria-label="Mois suivant"
          >
            <ChevronRightIcon />
          </Button>
        </div>

        <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
          Taxe
          <select className={selectCls} value={taxe} onChange={(e) => setTaxe(e.target.value)}>
            <option value="all">Toutes</option>
            {taxes.map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
          Statut
          <select className={selectCls} value={statut} onChange={(e) => setStatut(e.target.value)}>
            <option value="all">Tous</option>
            {FILTRES_STATUT.map((s) => (
              <option key={s} value={s}>{STATUT_LABEL[s]}</option>
            ))}
          </select>
        </label>

        {(taxe !== "all" || statut !== "all") ? (
          <Button
            type="button" variant="ghost" size="sm"
            onClick={() => { setTaxe("all"); setStatut("all"); }}
          >
            Réinitialiser
          </Button>
        ) : null}
      </Card>

      {/* Taxes permanentes (journalier) */}
      {permanents.length > 0 ? (
        <Card className="flex-row flex-wrap items-center gap-x-6 gap-y-2 border-primary/20 bg-primary/5 px-5 py-3">
          <span className="text-[13px] font-semibold text-primary">Perçues en continu</span>
          {permanents.map((p) => (
            <span key={p.type_taxe_id} className="text-[13px] text-muted-foreground">
              <span className="font-medium text-foreground">{p.type_taxe}</span>{" "}
              · {fcfa(p.montant_unitaire)} × {p.nb_contribuables}
            </span>
          ))}
        </Card>
      ) : null}

      {/* Grille du mois */}
      <div className="overflow-x-auto">
        <div className="min-w-[680px] overflow-hidden rounded-xl border border-border">
          <div className="grid grid-cols-7 gap-px bg-border">
            {JOURS.map((j) => (
              <div
                key={j}
                className="bg-muted px-2 py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"
              >
                {j}
              </div>
            ))}
            {cells.map((day, i) => {
              if (day === null) return <div key={`b-${i}`} className="min-h-[96px] bg-muted/30" />;
              const dayItems = byDay.get(day) ?? [];
              const isToday = todayDay === day && todayMonth === month;
              return (
                <div key={`d-${day}`} className="min-h-[96px] bg-card p-1.5">
                  <div className="mb-1 flex justify-end">
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full text-xs tabular-nums",
                        isToday ? "bg-foreground font-semibold text-background" : "text-muted-foreground",
                      )}
                    >
                      {day}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {dayItems.slice(0, 3).map((it, k) => (
                      <span
                        key={k}
                        title={`${it.type_taxe} · ${fcfa(it.montant_attendu)} · ${STATUT_LABEL[it.statut] ?? it.statut}`}
                        className={cn(
                          "flex items-center gap-1 truncate rounded px-1.5 py-0.5 text-[11px] font-medium",
                          PILL_CLASS[it.statut] ?? "bg-muted text-muted-foreground",
                        )}
                      >
                        {it.frequence === "annuel" ? (
                          <span className="size-1.5 shrink-0 rounded-[1px] border border-current" aria-hidden="true" />
                        ) : (
                          <span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
                        )}
                        <span className="truncate">{it.type_taxe}</span>
                      </span>
                    ))}
                    {dayItems.length > 3 ? (
                      <span className="px-1.5 text-[11px] text-muted-foreground">
                        +{dayItems.length - 3} autre{dayItems.length - 3 > 1 ? "s" : ""}
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Détail des échéances filtrées du mois */}
      <Card className="gap-0 p-0">
        <div className="border-b border-border px-5 py-3">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Échéances · {MOIS[month - 1]} {annee}
          </h2>
          <p className="text-xs text-muted-foreground">
            {monthEcheances.length} échéance{monthEcheances.length > 1 ? "s" : ""}
            {taxe !== "all" || statut !== "all" ? " (filtrées)" : ""}
          </p>
        </div>
        {monthEcheances.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted-foreground">
            Aucune échéance pour ce filtre.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {monthEcheances.map((i, idx) => (
              <li key={`${i.type_taxe_id}-${idx}`} className="flex items-center gap-4 px-5 py-3">
                <div className="flex w-12 shrink-0 flex-col items-center">
                  <span className="font-display text-xl font-semibold tabular-nums text-foreground">
                    {dayOf(i.echeance)}
                  </span>
                  <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                    {MOIS[month - 1].slice(0, 3)}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium text-foreground">{i.type_taxe}</div>
                  <div className="text-xs text-muted-foreground">
                    {i.nb_contribuables} contribuable{i.nb_contribuables > 1 ? "s" : ""}
                    {i.date_limite ? ` · limite ${formatDateFr(i.date_limite)}` : ""}
                    {i.penalite_applicable ? ` · pénalité ${fcfa(i.penalite_applicable)}` : ""}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="font-mono text-sm tabular-nums text-foreground">{fcfa(i.montant_attendu)}</span>
                  <Badge variant={STATUT_TONE[i.statut] ?? "secondary"}>
                    {STATUT_LABEL[i.statut] ?? i.statut}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
