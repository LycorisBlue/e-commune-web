"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Filter, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  initialSearch: string;
  initialZone: string;
  initialActivite: string;
  zones: string[];
  activites: string[];
  totalShown: number;
  total: number;
}

const SELECT_CLS =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 sm:w-auto";

export function ContribuablesFilters({
  initialSearch,
  initialZone,
  initialActivite,
  zones,
  activites,
  totalShown,
  total,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    const q      = String(fd.get("q")       ?? "").trim();
    const zone   = String(fd.get("zone")     ?? "").trim();
    const activite = String(fd.get("activite") ?? "").trim();
    if (q)       params.set("q", q);
    if (zone)    params.set("zone", zone);
    if (activite) params.set("activite", activite);
    startTransition(() => router.push(`?${params.toString()}`));
  };

  const hasFilters = initialSearch || initialZone || initialActivite;

  const clearAll = () => {
    startTransition(() => router.push("?"));
  };

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-3 sm:px-4"
    >
      {/* Recherche texte */}
      <div className="relative min-w-0 flex-1 basis-full sm:basis-[220px] lg:max-w-[280px]">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 top-1/2 size-[14px] -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          name="q"
          defaultValue={initialSearch}
          placeholder="Rechercher par nom ou IUC…"
          className="h-8 pl-8"
        />
      </div>

      {/* Filtre zone */}
      <div className="flex min-w-0 flex-1 basis-full items-center gap-1.5 sm:basis-auto">
        <Filter aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
        <select
          name="zone"
          defaultValue={initialZone}
          aria-label="Filtrer par zone"
          className={SELECT_CLS}
        >
          <option value="">Zone : toutes</option>
          {zones.map((z) => (
            <option key={z} value={z}>
              {z}
            </option>
          ))}
        </select>
      </div>

      {/* Filtre activité */}
      <select
        name="activite"
        defaultValue={initialActivite}
        aria-label="Filtrer par activité"
        className={SELECT_CLS}
      >
        <option value="">Activité : toutes</option>
        {activites.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </select>

      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Filtrage…" : "Filtrer"}
      </Button>

      {hasFilters ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="gap-1 text-muted-foreground"
          onClick={clearAll}
          disabled={pending}
        >
          <X className="size-3" aria-hidden="true" />
          Réinitialiser
        </Button>
      ) : null}

      <span className="w-full text-xs text-muted-foreground sm:ml-auto sm:w-auto">
        <strong className="text-foreground">{totalShown}</strong> sur {total}{" "}
        résultats
      </span>
    </form>
  );
}
