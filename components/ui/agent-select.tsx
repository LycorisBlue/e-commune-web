"use client";

import { User, X } from "lucide-react";

interface Agent {
  id: string;
  nom: string;
  prenom?: string | null;
  role?: string;
}

interface Props {
  agents: Agent[];
  selectedId?: string;
  selectedNom?: string;
  onSelect: (id: string, nom: string) => void;
  onClear: () => void;
  placeholder?: string;
}

const SELECT_CLS =
  "h-7 max-w-full rounded-sm border border-border bg-background px-2 text-[13px] text-foreground outline-none focus-visible:border-ring/50 focus-visible:ring-3 focus-visible:ring-ring/50";

export function AgentSelect({
  agents,
  selectedId,
  selectedNom,
  onSelect,
  onClear,
  placeholder = "Filtrer par agent…",
}: Props) {
  if (selectedId && selectedNom) {
    return (
      <span className="inline-flex max-w-full items-center gap-1.5 rounded-sm border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
        <User className="size-3 shrink-0" aria-hidden="true" />
        <span className="truncate">{selectedNom}</span>
        <button
          type="button"
          onClick={onClear}
          aria-label={`Retirer le filtre agent ${selectedNom}`}
          className="ml-0.5 text-primary/70 hover:text-primary"
        >
          <X className="size-3" />
        </button>
      </span>
    );
  }

  return (
    <select
      value=""
      onChange={(e) => {
        const agent = agents.find((a) => a.id === e.target.value);
        if (agent) {
          onSelect(agent.id, [agent.prenom, agent.nom].filter(Boolean).join(" "));
        }
      }}
      aria-label="Filtrer par agent"
      className={`${SELECT_CLS} w-full sm:w-auto`}
    >
      <option value="">{placeholder}</option>
      {agents.map((a) => (
        <option key={a.id} value={a.id}>
          {[a.prenom, a.nom].filter(Boolean).join(" ")}
          {a.role ? ` (${a.role})` : ""}
        </option>
      ))}
    </select>
  );
}
