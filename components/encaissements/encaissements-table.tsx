"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  XCircle,
} from "lucide-react";

import {
  rejeterEncaissementAction,
  validerEncaissementAction,
} from "@/app/actions/encaissement-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { type Periode } from "@/lib/date-range";
import {
  PROVIDER_LABELS,
  type Encaissement,
} from "@/lib/models/encaissement";
import { notify } from "@/lib/toast";
import { fcfa, formatDateTimeFr } from "@/lib/utils";

interface Tab {
  id: string;
  label: string;
  count: number;
}

interface Props {
  encaissements: Encaissement[];
  total: number;
  page: number;
  pageSize: number;
  from: string;
  to: string;
  periode: Periode;
  activeTab: string;
  tabs: Tab[];
  contribuableId?: string;
  contribuableNom?: string;
  agentId?: string;
  agentNom?: string;
}

function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function StatusBadge({ status }: { status: Encaissement["statut"] }) {
  if (status === "valide")
    return (
      <Badge variant="success" className="gap-1">
        <CheckCircle2 className="size-3" aria-hidden="true" />
        Validé
      </Badge>
    );
  if (status === "rejete")
    return (
      <Badge variant="destructive" className="gap-1">
        <XCircle className="size-3" aria-hidden="true" />
        Rejeté
      </Badge>
    );
  return (
    <Badge variant="warning" className="gap-1">
      <AlertTriangle className="size-3" aria-hidden="true" />
      Provisoire
    </Badge>
  );
}

export function EncaissementsTable({
  encaissements,
  total,
  page,
  pageSize,
  from,
  to,
  periode,
  activeTab,
  tabs,
  contribuableId,
  contribuableNom,
  agentId,
  agentNom,
}: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();

  const provisoires = encaissements.filter((e) => e.statut === "provisoire");
  const allChecked =
    provisoires.length > 0 && provisoires.every((e) => selected.has(e.id));
  const selectedMontant = encaissements
    .filter((e) => selected.has(e.id))
    .reduce((acc, e) => acc + e.montant, 0);

  const toggleAll = () => {
    if (allChecked) setSelected(new Set());
    else setSelected(new Set(provisoires.map((e) => e.id)));
  };

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const buildParams = (overrides: Record<string, string> = {}) => {
    const base: Record<string, string> = {
      periode,
      ...(activeTab !== "all" ? { tab: activeTab } : {}),
      ...(periode === "personnalise" ? { from, to } : {}),
      ...(contribuableId ? { contribuable_id: contribuableId } : {}),
      ...(contribuableNom ? { contribuable_nom: contribuableNom } : {}),
      ...(agentId ? { agent_id: agentId } : {}),
      ...(agentNom ? { agent_nom: agentNom } : {}),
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

  const switchTab = (tabId: string) => {
    navigate({ tab: tabId === "all" ? "" : tabId, page: "1" });
  };

  const callAction = async (
    fn: (
      _p: { success: boolean; message: string },
      fd: FormData,
    ) => Promise<{ success: boolean; message: string }>,
    id: string,
    extra?: Record<string, string>,
  ) => {
    const fd = new FormData();
    fd.set("id", id);
    if (extra) for (const [k, v] of Object.entries(extra)) fd.set(k, v);
    return fn({ success: false, message: "" }, fd);
  };

  const validerOne = async (id: string) => {
    setBusy(true);
    try {
      const r = await callAction(validerEncaissementAction, id);
      if (r.success) notify.success("Encaissement validé");
      else notify.error("Erreur", r.message);
    } finally {
      setBusy(false);
      setSelected((p) => {
        const n = new Set(p);
        n.delete(id);
        return n;
      });
    }
  };

  const rejeterOne = async (id: string) => {
    const motif = window.prompt("Motif du rejet :");
    if (!motif) return;
    setBusy(true);
    try {
      const r = await callAction(rejeterEncaissementAction, id, { motif });
      if (r.success) notify.success("Encaissement rejeté");
      else notify.error("Erreur", r.message);
    } finally {
      setBusy(false);
      setSelected((p) => {
        const n = new Set(p);
        n.delete(id);
        return n;
      });
    }
  };

  const batchValider = async () => {
    const ids = [...selected];
    if (ids.length === 0) return;
    setBusy(true);
    try {
      const results = await Promise.allSettled(
        ids.map((id) => callAction(validerEncaissementAction, id)),
      );
      const ok = results.filter(
        (r) => r.status === "fulfilled" && r.value.success,
      ).length;
      const ko = ids.length - ok;
      if (ok > 0)
        notify.success(
          `${ok} encaissement${ok > 1 ? "s" : ""} validé${ok > 1 ? "s" : ""}`,
        );
      if (ko > 0) notify.error("Erreurs", `${ko} échec(s)`);
    } finally {
      setSelected(new Set());
      setBusy(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <Card className="gap-0 py-0">
      {/* ── Onglets statut + sélection groupée ───────────────────── */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <div className="flex gap-1 rounded-sm bg-muted p-0.5">
          {tabs.map((t) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => switchTab(t.id)}
                aria-pressed={isActive || undefined}
                className={`inline-flex h-7 items-center gap-1.5 rounded-[3px] px-2.5 text-xs ${
                  isActive
                    ? "bg-card text-foreground shadow-[inset_0_0_0_1px_var(--border)] font-semibold"
                    : "text-muted-foreground font-medium hover:text-foreground"
                }`}
              >
                {t.label}
                <span
                  className={`rounded-sm px-1 text-[10px] font-semibold ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground/70"
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {selected.size > 0 ? (
          <div className="ml-auto flex items-center gap-2 rounded-sm border border-primary/20 bg-primary/5 px-2.5 py-1.5 text-xs">
            <Check
              aria-hidden="true"
              strokeWidth={2.5}
              className="size-3.5 text-primary"
            />
            <span className="font-semibold text-primary">
              {selected.size} sélectionné{selected.size > 1 ? "s" : ""}
            </span>
            <span className="text-muted-foreground">
              · {fcfa(selectedMontant)}
            </span>
            <Button
              size="sm"
              className="ml-1 gap-1"
              onClick={batchValider}
              disabled={busy}
            >
              <Check
                aria-hidden="true"
                strokeWidth={2.5}
                className="size-3"
              />
              Valider le lot
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1"
              onClick={() => setSelected(new Set())}
              disabled={busy}
            >
              <X aria-hidden="true" strokeWidth={2.5} className="size-3" />
              Annuler
            </Button>
          </div>
        ) : null}
      </div>

      {/* ── Table ─────────────────────────────────────────────────── */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-9">
              <input
                type="checkbox"
                aria-label="Tout sélectionner"
                checked={allChecked}
                onChange={toggleAll}
                disabled={provisoires.length === 0}
                className="size-[14px] appearance-none rounded-[3px] border-[1.5px] border-input bg-card checked:border-primary checked:bg-primary"
              />
            </TableHead>
            <TableHead>Référence</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Contribuable</TableHead>
            <TableHead>Taxe</TableHead>
            <TableHead>Montant</TableHead>
            <TableHead>Agent</TableHead>
            <TableHead>Mode</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="text-right">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {encaissements.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={10}
                className="py-12 text-center text-sm text-muted-foreground"
              >
                Aucun encaissement pour cette période.
              </TableCell>
            </TableRow>
          ) : (
            encaissements.map((e) => {
              const checked = selected.has(e.id);
              const canSelect = e.statut === "provisoire";
              return (
                <TableRow
                  key={e.id}
                  className={checked ? "bg-primary/5" : undefined}
                >
                  <TableCell>
                    <input
                      type="checkbox"
                      aria-label={`Sélectionner ${e.reference ?? e.id}`}
                      checked={checked}
                      onChange={() => toggleOne(e.id)}
                      disabled={!canSelect}
                      className="size-[14px] appearance-none rounded-[3px] border-[1.5px] border-input bg-card checked:border-primary checked:bg-primary disabled:opacity-30"
                    />
                  </TableCell>
                  <TableCell className="font-mono text-[11px] text-muted-foreground">
                    {e.reference ?? e.id.slice(0, 8)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDateTimeFr(e.date)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="inline-flex size-7 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground"
                      >
                        {initialsOf(e.contribuableName)}
                      </span>
                      <div>
                        <div className="text-[13px] font-medium text-foreground">
                          {e.contribuableName}
                        </div>
                        {e.iuc ? (
                          <div className="font-mono text-[11px] text-muted-foreground/80">
                            {e.iuc}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs">
                    {e.typeTaxeLibelle ?? "—"}
                  </TableCell>
                  <TableCell className="text-[13px] font-semibold tabular-nums text-foreground">
                    {fcfa(e.montant)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {e.agentName}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {PROVIDER_LABELS[e.provider ?? "cash"] ?? e.provider}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={e.statut} />
                  </TableCell>
                  <TableCell>
                    {e.statut === "provisoire" ? (
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="outline"
                          size="icon-sm"
                          className="border-success/30 bg-success/10 text-success hover:bg-success/20"
                          aria-label="Valider"
                          onClick={() => validerOne(e.id)}
                          disabled={busy}
                        >
                          <Check
                            aria-hidden="true"
                            strokeWidth={2.5}
                            className="size-3"
                          />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon-sm"
                          className="border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20"
                          aria-label="Rejeter"
                          onClick={() => rejeterOne(e.id)}
                          disabled={busy}
                        >
                          <X
                            aria-hidden="true"
                            strokeWidth={2.5}
                            className="size-3"
                          />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex justify-end">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Voir"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      {/* ── Pagination ────────────────────────────────────────────── */}
      <div className="flex items-center justify-between border-t border-border px-4 py-3">
        <span className="text-xs text-muted-foreground">
          {total} résultat{total > 1 ? "s" : ""} · page {page} / {totalPages}
        </span>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            disabled={page <= 1}
            onClick={() =>
              navigate({ page: String(Math.max(1, page - 1)) })
            }
          >
            <ChevronLeft className="size-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            disabled={page >= totalPages}
            onClick={() =>
              navigate({ page: String(Math.min(totalPages, page + 1)) })
            }
          >
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
