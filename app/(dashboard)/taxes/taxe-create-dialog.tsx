"use client";

import { useActionState, useEffect, useRef } from "react";
import { PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { createTaxeAction, type TaxeFormState } from "./actions";

const initial: TaxeFormState = { error: null, success: false };

export function TaxeCreateDialog() {
  const [state, dispatch, pending] = useActionState(createTaxeAction, initial);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <PlusIcon className="h-4 w-4" />
          Nouveau type de taxe
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nouveau type de taxe</DialogTitle>
        </DialogHeader>

        <form ref={formRef} action={dispatch} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="libelle">Libellé <span className="text-destructive">*</span></Label>
            <Input
              id="libelle"
              name="libelle"
              placeholder="ex : Taxe journalière de marché"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="code">Code <span className="text-destructive">*</span></Label>
            <Input
              id="code"
              name="code"
              placeholder="ex : marche_journalier"
              pattern="[a-z0-9_]+"
              title="Minuscules, chiffres et underscores uniquement"
              required
            />
            <p className="text-xs text-muted-foreground">Minuscules, chiffres et underscores. Utilisé comme identifiant.</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="montant">Montant (XOF) <span className="text-destructive">*</span></Label>
            <Input
              id="montant"
              name="montant"
              type="number"
              min="1"
              step="1"
              placeholder="500"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="frequence">Fréquence</Label>
            <select
              id="frequence"
              name="frequence"
              defaultValue="journalier"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="journalier">Journalier</option>
              <option value="mensuel">Mensuel</option>
              <option value="annuel">Annuel</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="delai_paiement">Délai de paiement (jours)</Label>
            <Input
              id="delai_paiement"
              name="delai_paiement"
              type="number"
              min="0"
              step="1"
              placeholder="ex : 5 (laisser vide si sans délai)"
            />
            <p className="text-xs text-muted-foreground">Nombre de jours après la période pour payer sans pénalité.</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              name="description"
              rows={3}
              placeholder="Description optionnelle..."
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>

          {state.error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {state.error}
            </p>
          )}

          {state.success && (
            <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary font-medium">
              Type de taxe créé avec succès.
            </p>
          )}

          <Button type="submit" disabled={pending} className="mt-2">
            {pending ? "Création..." : "Créer le type de taxe"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
