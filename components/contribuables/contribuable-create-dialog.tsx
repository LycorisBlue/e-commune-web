"use client";

import { useState, useTransition } from "react";
import { Check, Plus, Zap } from "lucide-react";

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
          className="flex max-h-[480px] flex-col gap-5 overflow-y-auto px-6 py-6"
        >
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
            </div>
          </section>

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

          <section>
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
              Taxes applicables
            </h3>
            {typesTaxes.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Aucun type de taxe actif. Configurez-en dans Taxes & Impôts.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {typesTaxes.map((t) => {
                  const on = activeTaxes.has(t.id);
                  return (
                    <li key={t.id}>
                      <label
                        className={`flex cursor-pointer items-center gap-3 rounded-sm border p-3 transition-colors ${
                          on
                            ? "border-primary bg-primary/5"
                            : "border-border bg-card"
                        }`}
                      >
                        <span className="relative inline-flex">
                          <input
                            type="checkbox"
                            name="type_taxe_ids"
                            value={t.id}
                            checked={on}
                            onChange={() => toggle(t.id)}
                            className="peer size-4 shrink-0 appearance-none rounded-[3px] border-[1.5px] border-input bg-card checked:border-primary checked:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                          />
                          <Check
                            aria-hidden="true"
                            strokeWidth={3}
                            className="pointer-events-none absolute inset-0 m-auto size-[11px] text-white opacity-0 peer-checked:opacity-100"
                          />
                        </span>
                        <span className="inline-flex rounded-sm border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                          {t.code}
                        </span>
                        <span className="flex-1 text-[13px] text-foreground">
                          {t.libelle}
                        </span>
                        <span className="text-[13px] font-semibold text-foreground">
                          {fcfa(t.montant)}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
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
