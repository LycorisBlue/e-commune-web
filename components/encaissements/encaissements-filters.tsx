"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Calendar } from "lucide-react";

import { ContribuableSelect } from "@/components/encaissements/contribuable-select";
import { AgentSelect } from "@/components/ui/agent-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PERIODE_OPTIONS, type Periode } from "@/lib/date-range";

interface Agent {
  id: string;
  nom: string;
  prenom?: string | null;
  role?: string;
}

interface Props {
  agents: Agent[];
  periode: Periode;
  from: string;
  to: string;
  agentId?: string;
  agentNom?: string;
  contribuableId?: string;
  contribuableNom?: string;
}

export function EncaissementsFilters({
  agents,
  periode,
  from,
  to,
  agentId,
  agentNom,
  contribuableId,
  contribuableNom,
}: Props) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [customFrom, setCustomFrom] = useState(from);
  const [customTo, setCustomTo] = useState(to);

  const buildParams = (overrides: Record<string, string> = {}) => {
    const base: Record<string, string> = {
      periode,
      ...(periode === "personnalise" ? { from, to } : {}),
      ...(agentId ? { agent_id: agentId } : {}),
      ...(agentNom ? { agent_nom: agentNom } : {}),
      ...(contribuableId ? { contribuable_id: contribuableId } : {}),
      ...(contribuableNom ? { contribuable_nom: contribuableNom } : {}),
    };
    return new URLSearchParams(
      Object.fromEntries(
        Object.entries({ ...base, ...overrides }).filter(([, v]) => v !== ""),
      ),
    );
  };

  const navigate = (overrides: Record<string, string>) => {
    startTransition(() => router.push(`?${buildParams(overrides).toString()}`));
  };

  const switchPeriode = (p: Periode) => {
    const params: Record<string, string> = { periode: p };
    if (p === "personnalise") { params.from = from; params.to = to; }
    if (agentId)        params.agent_id = agentId;
    if (agentNom)       params.agent_nom = agentNom;
    if (contribuableId) params.contribuable_id = contribuableId;
    if (contribuableNom) params.contribuable_nom = contribuableNom;
    startTransition(() => router.push(`?${new URLSearchParams(params).toString()}`));
  };

  const applyCustom = () => {
    if (!customFrom || !customTo) return;
    navigate({ periode: "personnalise", from: customFrom, to: customTo, page: "1" });
  };

  const selectAgent = (id: string, nom: string) => {
    navigate({ agent_id: id, agent_nom: nom, page: "1" });
  };

  const clearAgent = () => {
    navigate({ agent_id: "", agent_nom: "", page: "1" });
  };

  const selectContribuable = (id: string, nom: string) => {
    navigate({ contribuable_id: id, contribuable_nom: nom, page: "1" });
  };

  const clearContribuable = () => {
    navigate({ contribuable_id: "", contribuable_nom: "", page: "1" });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-1 rounded-sm bg-muted p-0.5">
          {PERIODE_OPTIONS.map((opt) => {
            const isActive = periode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => switchPeriode(opt.id)}
                aria-pressed={isActive || undefined}
                className={`inline-flex h-7 items-center rounded-[3px] px-3 text-xs transition-colors ${
                  isActive
                    ? "bg-card font-semibold text-foreground shadow-[inset_0_0_0_1px_var(--border)]"
                    : "font-medium text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {periode !== "personnalise" && (
          <span className="flex items-center gap-1.5 rounded-sm border border-border px-2.5 py-1 text-[11px] text-muted-foreground">
            <Calendar className="size-3" aria-hidden="true" />
            {from === to ? from : `${from} → ${to}`}
          </span>
        )}

        <ContribuableSelect
          selectedId={contribuableId}
          selectedNom={contribuableNom}
          onSelect={selectContribuable}
          onClear={clearContribuable}
        />

        {agents.length > 0 && (
          <AgentSelect
            agents={agents}
            selectedId={agentId}
            selectedNom={agentNom}
            onSelect={selectAgent}
            onClear={clearAgent}
          />
        )}
      </div>

      {periode === "personnalise" && (
        <div className="flex flex-wrap items-end gap-3 rounded-sm border border-border bg-muted/30 px-4 py-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="enc-from" className="text-[11px] font-medium text-muted-foreground">
              Date de début
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="enc-from"
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="h-8 pl-8 w-40"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="enc-to" className="text-[11px] font-medium text-muted-foreground">
              Date de fin
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="enc-to"
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="h-8 pl-8 w-40"
              />
            </div>
          </div>
          <Button size="sm" onClick={applyCustom} disabled={!customFrom || !customTo}>
            Appliquer
          </Button>
          {from && to && (
            <span className="text-[11px] text-muted-foreground">
              Période affichée&nbsp;: {from} → {to}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
