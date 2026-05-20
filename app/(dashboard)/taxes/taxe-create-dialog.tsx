"use client";

import { useState, useTransition } from "react";
import { Check, Plus } from "lucide-react";

import { createTypeTaxeAction } from "@/app/actions/type-taxe-actions";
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
import { notify } from "@/lib/toast";

export function TaxeCreateDialog() {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const onSubmit = (formData: FormData) => {
    startTransition(async () => {
      const r = await createTypeTaxeAction(
        { success: false, message: "" },
        formData,
      );
      if (r.success) {
        notify.success("Type de taxe créé", r.message);
        setOpen(false);
      } else if (r.message) {
        notify.error("Erreur", r.message);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus aria-hidden="true" className="size-3.5" />
          Nouveau type de taxe
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-[520px] gap-0 p-0">
        <DialogHeader className="border-b border-border px-6 py-5">
          <DialogTitle className="text-lg font-semibold">
            Nouveau type de taxe
          </DialogTitle>
          <DialogDescription>
            Ajouter une taxe au catalogue
          </DialogDescription>
        </DialogHeader>

        <form
          id="taxe-create-form"
          action={onSubmit}
          className="flex flex-col gap-4 px-6 py-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="tx-code" className="mb-2 text-xs">
                Code <span className="text-destructive">*</span>
              </Label>
              <Input
                id="tx-code"
                name="code"
                required
                pattern="[a-z0-9_]+"
                placeholder="taxe_stationnement"
              />
            </div>
            <div>
              <Label htmlFor="tx-frequence" className="mb-2 text-xs">
                Fréquence
              </Label>
              <select
                id="tx-frequence"
                name="frequence"
                defaultValue="mensuel"
                className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="journalier">Journalier</option>
                <option value="mensuel">Mensuel</option>
                <option value="annuel">Annuel</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="tx-libelle" className="mb-2 text-xs">
                Libellé <span className="text-destructive">*</span>
              </Label>
              <Input
                id="tx-libelle"
                name="libelle"
                required
                placeholder="Taxe de stationnement"
              />
            </div>
            <div>
              <Label htmlFor="tx-montant" className="mb-2 text-xs">
                Montant (FCFA) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="tx-montant"
                name="montant"
                type="number"
                min="0"
                step="100"
                required
                placeholder="500"
              />
            </div>
            <div>
              <Label htmlFor="tx-delai" className="mb-2 text-xs">
                Délai paiement (jours)
              </Label>
              <Input
                id="tx-delai"
                name="delai_paiement"
                type="number"
                min="0"
                placeholder="0"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="tx-desc" className="mb-2 text-xs">
                Description
              </Label>
              <Input
                id="tx-desc"
                name="description"
                placeholder="Notes optionnelles"
              />
            </div>
          </div>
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
            form="taxe-create-form"
            disabled={pending}
            className="gap-1.5"
          >
            <Check aria-hidden="true" className="size-3.5" />
            {pending ? "Création…" : "Créer le type"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
