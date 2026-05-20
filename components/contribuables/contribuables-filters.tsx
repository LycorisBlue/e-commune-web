"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Filter, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  initialSearch: string;
  totalShown: number;
  total: number;
}

export function ContribuablesFilters({
  initialSearch,
  totalShown,
  total,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const q = String(fd.get("q") ?? "").trim();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  };

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3"
    >
      <div className="relative max-w-[320px] flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 top-1/2 size-[14px] -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          name="q"
          defaultValue={initialSearch}
          placeholder="Rechercher par nom ou IUC…"
          className="h-9 pl-8"
        />
      </div>

      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Recherche…" : "Rechercher"}
      </Button>

      <div className="flex items-center gap-2">
        <Button type="button" variant="outline" size="sm" className="gap-1.5">
          <Filter aria-hidden="true" className="size-3" />
          Zone : toutes
          <ChevronDown aria-hidden="true" className="size-3" />
        </Button>
        <Button type="button" variant="outline" size="sm" className="gap-1.5">
          Activité : toutes
          <ChevronDown aria-hidden="true" className="size-3" />
        </Button>
      </div>

      <span className="ml-auto text-xs text-muted-foreground">
        <strong className="text-foreground">{totalShown}</strong> sur {total}{" "}
        résultats
      </span>
    </form>
  );
}
