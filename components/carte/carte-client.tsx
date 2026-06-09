"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { Crosshair, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { GeoContribuable } from "@/lib/services/contribuables";

// Import dynamique pour éviter le SSR de Leaflet (accès à window/document)
const CarteMap = dynamic(
  () => import("./carte-map").then((m) => m.CarteMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-muted/20">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <div className="size-8 animate-spin rounded-full border-2 border-border border-t-primary" />
          <span className="text-sm">Chargement de la carte…</span>
        </div>
      </div>
    ),
  },
);

type StatutFilter = "tous" | "a_jour" | "en_retard";

interface Props {
  points: GeoContribuable[];
}

export function CarteClient({ points }: Props) {
  const [search, setSearch] = useState("");
  const [statut, setStatut] = useState<StatutFilter>("tous");
  const [fitTrigger, setFitTrigger] = useState(0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return points.filter((p) => {
      const matchSearch =
        !q ||
        p.nom.toLowerCase().includes(q) ||
        p.iuc.toLowerCase().includes(q) ||
        p.zone.toLowerCase().includes(q);
      const matchStatut = statut === "tous" || p.statut === statut;
      return matchSearch && matchStatut;
    });
  }, [points, search, statut]);

  const aJour = points.filter((p) => p.statut === "a_jour").length;
  const enRetard = points.filter((p) => p.statut === "en_retard").length;
  const hasFilter = search.trim() !== "" || statut !== "tous";

  const reset = () => {
    setSearch("");
    setStatut("tous");
    setFitTrigger((n) => n + 1);
  };

  const STATUT_BTNS: { id: StatutFilter; label: string; color: string }[] = [
    { id: "tous", label: "Tous", color: "" },
    { id: "a_jour", label: "À jour", color: "text-success" },
    { id: "en_retard", label: "En retard", color: "text-destructive" },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden lg:flex-row">
      {/* ── Sidebar ───────────────────────────────────────────────── */}
      <aside className="flex max-h-[44dvh] shrink-0 flex-col overflow-y-auto border-b border-border bg-card lg:max-h-none lg:w-[280px] lg:border-b-0 lg:border-r">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-base font-semibold text-foreground">Cartographie</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {filtered.length} / {points.length} contribuable
            {points.length > 1 ? "s" : ""} affiché
            {filtered.length > 1 ? "s" : ""}
          </p>
        </div>

        <div className="grid gap-4 px-4 py-4 sm:grid-cols-2 lg:flex lg:flex-1 lg:flex-col lg:gap-5 lg:px-5">
          {/* Recherche */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-foreground">Recherche</span>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-1/2 size-[14px] -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                placeholder="Nom, IUC ou zone…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-8 pl-8 pr-7 text-sm"
                aria-label="Rechercher un contribuable"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Effacer la recherche"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Filtre statut */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-foreground">Statut de paiement</span>
            <div className="flex gap-1 rounded-sm bg-muted p-0.5">
              {STATUT_BTNS.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setStatut(btn.id)}
                  aria-pressed={statut === btn.id}
                  className={`flex-1 inline-flex h-7 items-center justify-center rounded-[3px] text-xs font-medium transition-colors ${
                    statut === btn.id
                      ? "bg-card text-foreground shadow-[inset_0_0_0_1px_var(--border)]"
                      : "text-muted-foreground hover:text-foreground"
                  } ${statut === btn.id && btn.color ? btn.color : ""}`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          {/* Légende / stats */}
          <div className="rounded-sm border border-border bg-muted/20 p-3">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Légende
            </div>
            <ul className="flex flex-col gap-1.5">
              <li className="flex items-center justify-between gap-2 text-[13px]">
                <span className="flex items-center gap-2">
                  <span className="size-2.5 shrink-0 rounded-full bg-success" aria-hidden="true" />
                  À jour
                </span>
                <span className="font-mono text-xs font-semibold text-foreground">{aJour}</span>
              </li>
              <li className="flex items-center justify-between gap-2 text-[13px]">
                <span className="flex items-center gap-2">
                  <span className="size-2.5 shrink-0 rounded-full bg-destructive" aria-hidden="true" />
                  En retard
                </span>
                <span className="font-mono text-xs font-semibold text-foreground">{enRetard}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Actions bas de sidebar */}
        <div className="flex flex-col gap-2 border-t border-border px-4 py-4 sm:flex-row lg:flex-col lg:px-5">
          <Button
            variant="outline"
            size="sm"
            className="w-full gap-2"
            onClick={() => setFitTrigger((n) => n + 1)}
            disabled={filtered.length === 0}
          >
            <Crosshair aria-hidden="true" className="size-3.5" />
            Centrer la vue
          </Button>
          {hasFilter && (
            <Button
              variant="ghost"
              size="sm"
              className="w-full gap-2 text-muted-foreground"
              onClick={reset}
            >
              <X aria-hidden="true" className="size-3.5" />
              Réinitialiser les filtres
            </Button>
          )}
        </div>
      </aside>

      {/* ── Zone carte ────────────────────────────────────────────── */}
      <div className="relative min-h-[360px] flex-1 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center bg-muted/10">
            <div className="rounded-md border border-border bg-card px-5 py-4 text-center shadow-sm">
              <p className="text-sm font-medium text-foreground">Aucun résultat</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {hasFilter
                  ? "Aucun contribuable ne correspond à vos filtres."
                  : "Aucun contribuable géolocalisé."}
              </p>
              {hasFilter && (
                <Button variant="outline" size="sm" className="mt-3" onClick={reset}>
                  Réinitialiser
                </Button>
              )}
            </div>
          </div>
        ) : (
          <CarteMap points={filtered} fitTrigger={fitTrigger} />
        )}
      </div>
    </div>
  );
}
