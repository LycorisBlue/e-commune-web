"use client";

import { useMemo, useState } from "react";
import { Calendar, Download, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { notify } from "@/lib/toast";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function firstDayOfMonth(): string {
  const d = new Date();
  d.setDate(1);
  return d.toISOString().slice(0, 10);
}

function startOfWeek(): string {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().slice(0, 10);
}

function startOfPrevMonth(): { from: string; to: string } {
  const d = new Date();
  const from = new Date(d.getFullYear(), d.getMonth() - 1, 1);
  const to = new Date(d.getFullYear(), d.getMonth(), 0);
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
}

const PRESETS = [
  { label: "Aujourd'hui", get: () => ({ from: todayIso(), to: todayIso() }) },
  { label: "Cette semaine", get: () => ({ from: startOfWeek(), to: todayIso() }) },
  { label: "Ce mois-ci", get: () => ({ from: firstDayOfMonth(), to: todayIso() }) },
  { label: "Mois précédent", get: startOfPrevMonth },
];

export function ExportForm() {
  const [from, setFrom] = useState(firstDayOfMonth());
  const [to, setTo] = useState(todayIso());
  const [pending, setPending] = useState(false);

  const applyPreset = (presetIdx: number) => {
    const { from: f, to: t } = PRESETS[presetIdx].get();
    setFrom(f);
    setTo(t);
  };

  const activePreset = useMemo(() => {
    return PRESETS.findIndex((p) => {
      const v = p.get();
      return v.from === from && v.to === to;
    });
  }, [from, to]);

  const onExport = async () => {
    if (!from || !to) {
      notify.error("Dates manquantes", "Choisissez une période.");
      return;
    }
    setPending(true);
    try {
      const res = await fetch(
        `/api/proxy/export/sigcot?from=${from}&to=${to}`,
      );
      if (!res.ok) {
        const txt = await res.text();
        notify.error("Échec de l'export", txt || `HTTP ${res.status}`);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sigcot-${from}-${to}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      notify.success("Export généré", `sigcot-${from}-${to}.xlsx`);
    } catch (err) {
      notify.error(
        "Erreur réseau",
        err instanceof Error ? err.message : "Connexion impossible",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <section className="mb-6">
        <Label className="mb-2 text-xs">Période</Label>
        <div className="mb-3 flex flex-wrap gap-1.5">
          {PRESETS.map((p, i) => (
            <Button
              key={p.label}
              type="button"
              variant={activePreset === i ? "default" : "outline"}
              size="sm"
              onClick={() => applyPreset(i)}
              className={
                activePreset === i
                  ? "border-primary/30 bg-primary/10 font-semibold text-primary hover:bg-primary/15"
                  : ""
              }
            >
              {p.label}
            </Button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="exp-from" className="mb-2 text-[11px]">
              Du
            </Label>
            <div className="relative">
              <Calendar
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="exp-from"
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="exp-to" className="mb-2 text-[11px]">
              Au
            </Label>
            <div className="relative">
              <Calendar
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="exp-to"
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          onClick={onExport}
          disabled={pending}
          className="gap-1.5"
        >
          {pending ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Download aria-hidden="true" className="size-3.5" />
          )}
          {pending ? "Génération…" : "Générer et télécharger"}
        </Button>
      </div>
    </>
  );
}
