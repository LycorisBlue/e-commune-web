"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Check, ChevronDown, Plus, Search, X, Zap } from "lucide-react";

import { createContribuableAction } from "@/app/actions/contribuable-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { TypeTaxe } from "@/lib/models/type-taxe";
import { notify } from "@/lib/toast";
import { fcfa } from "@/lib/utils";

interface Props {
  trigger?: React.ReactNode;
  typesTaxes: TypeTaxe[];
}

/* ── Multiselect taxes avec recherche ──────────────────────────── */

interface TaxesMultiSelectProps {
  taxes: TypeTaxe[];
  selected: Set<string>;
  onToggle: (id: string) => void;
}

function TaxesMultiSelect({ taxes, selected, onToggle }: TaxesMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = taxes.filter((t) => {
    const q = query.toLowerCase();
    return (
      t.libelle.toLowerCase().includes(q) ||
      t.code.toLowerCase().includes(q)
    );
  });

  const selectedTaxes = taxes.filter((t) => selected.has(t.id));

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm text-left transition-colors hover:border-ring/50 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {selectedTaxes.length === 0 ? (
          <span className="text-muted-foreground">Sélectionner les taxes…</span>
        ) : (
          selectedTaxes.map((t) => (
            <span
              key={t.id}
              className="inline-flex items-center gap-1 rounded-sm border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] text-primary"
            >
              {t.code}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onToggle(t.id); }}
                aria-label={`Retirer ${t.libelle}`}
                className="text-primary/70 hover:text-primary"
              >
                <X className="size-2.5" />
              </button>
              <input type="hidden" name="type_taxe_ids" value={t.id} />
            </span>
          ))
        )}
        <ChevronDown
          className={`ml-auto size-3.5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-full rounded-md border border-border bg-card shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
          {/* Recherche */}
          <div className="flex items-center gap-2 border-b border-border px-3 py-2">
            <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher…"
              className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              autoFocus
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          {/* Liste */}
          <ul
            role="listbox"
            aria-multiselectable="true"
            aria-label="Taxes applicables"
            className="max-h-52 overflow-y-auto py-1"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-xs text-muted-foreground">
                Aucune taxe trouvée.
              </li>
            ) : (
              filtered.map((t) => {
                const on = selected.has(t.id);
                return (
                  <li key={t.id} role="option" aria-selected={on}>
                    <button
                      type="button"
                      onClick={() => onToggle(t.id)}
                      className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-muted ${on ? "bg-primary/5" : ""}`}
                    >
                      {/* Checkbox visuelle */}
                      <span
                        className={`relative inline-flex size-4 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] transition-colors ${
                          on
                            ? "border-primary bg-primary"
                            : "border-input bg-card"
                        }`}
                      >
                        {on && (
                          <Check strokeWidth={3} className="size-[10px] text-white" aria-hidden="true" />
                        )}
                      </span>

                      <span className="rounded-sm border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                        {t.code}
                      </span>

                      <span className="min-w-0 flex-1 truncate text-[13px] text-foreground">
                        {t.libelle}
                      </span>

                      <span className="shrink-0 text-[12px] font-semibold text-foreground">
                        {fcfa(t.montant)}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>

          {filtered.length > 0 && (
            <div className="border-t border-border px-3 py-2 text-[11px] text-muted-foreground">
              {selected.size} sélectionnée{selected.size > 1 ? "s" : ""} sur {taxes.length}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Dialog principal ──────────────────────────────────────────── */

export function ContribuableCreateDialog({ trigger, typesTaxes }: Props) {
  const [open, setOpen] = useState(false);
  const [activeTaxes, setActiveTaxes] = useState<Set<string>>(new Set());
  const [pending, startTransition] = useTransition();

  const onSubmit = (formData: FormData) => {
    startTransition(async () => {
      const r = await createContribuableAction(
        { success: false, message: "" },
        formData,
      );
      if (r.success) {
        notify.success("Contribuable créé", r.message);
        setOpen(false);
        setActiveTaxes(new Set());
      } else if (r.message) {
        notify.error("Erreur", r.message);
      }
    });
  };

  const toggle = (id: string) => {
    setActiveTaxes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="sm" className="gap-1.5">
            <Plus aria-hidden="true" className="size-3.5" />
            Nouveau contribuable
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-[600px] gap-0 p-0">
        <DialogHeader className="border-b border-border px-6 py-5">
          <DialogTitle className="text-lg font-semibold">
            Nouveau contribuable
          </DialogTitle>
          <DialogDescription>
            Création depuis le bureau — pour reprise du registre papier
          </DialogDescription>
        </DialogHeader>

        <form
          id="contribuable-create-form"
          action={onSubmit}
          className="flex max-h-[520px] flex-col gap-5 overflow-y-auto px-6 py-6"
        >
          {/* ── Section identité ── */}
          <section>
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
              Identité
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="cr-nom" className="mb-2 text-xs">
                  Nom complet <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="cr-nom"
                  name="nom"
                  required
                  placeholder="Koné Dramane"
                />
              </div>
              <div>
                <Label htmlFor="cr-iuc" className="mb-2 text-xs">
                  IUC (optionnel)
                </Label>
                <Input
                  id="cr-iuc"
                  name="iuc"
                  placeholder="Auto-généré si vide"
                />
              </div>
              <div>
                <Label htmlFor="cr-cni" className="mb-2 text-xs">
                  N° CNI / NIF (optionnel)
                </Label>
                <Input id="cr-cni" name="nif_cni" placeholder="C012345678" />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="cr-tel" className="mb-2 text-xs">
                  Numéro de téléphone (optionnel)
                </Label>
                <Input
                  id="cr-tel"
                  name="telephone"
                  type="tel"
                  placeholder="+225 07 00 00 00 00"
                />
              </div>
            </div>
          </section>

          {/* ── Section activité ── */}
          <section>
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
              Activité
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="cr-activite" className="mb-2 text-xs">
                  Type d&apos;activité{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="cr-activite"
                  name="type_activite"
                  required
                  placeholder="Restauration"
                />
              </div>
              <div>
                <Label htmlFor="cr-zone" className="mb-2 text-xs">
                  Zone / secteur
                </Label>
                <Input id="cr-zone" name="zone" placeholder="Marché central" />
              </div>
            </div>
          </section>

          {/* ── Section taxes ── */}
          <section>
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
              Taxes applicables
            </h3>
            {typesTaxes.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Aucun type de taxe actif. Configurez-en dans Taxes & Impôts.
              </p>
            ) : (
              <TaxesMultiSelect
                taxes={typesTaxes}
                selected={activeTaxes}
                onToggle={toggle}
              />
            )}
          </section>

          <aside
            role="note"
            className="flex gap-2.5 rounded-sm border border-primary/20 bg-primary/5 p-3"
          >
            <Zap
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-primary"
            />
            <p className="text-xs leading-relaxed text-primary">
              Un <strong>IUC unique</strong> et un{" "}
              <strong>QR code signé HMAC</strong> seront générés automatiquement
              à la création.
            </p>
          </aside>
        </form>

        <DialogFooter className="border-t border-border px-6 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={pending}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            form="contribuable-create-form"
            disabled={pending}
            className="gap-1.5"
          >
            <Check aria-hidden="true" className="size-3.5" />
            {pending ? "Création…" : "Créer le contribuable"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
