"use client";

import { useState, useTransition } from "react";
import { PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { notify } from "@/lib/toast";
import { createContribuableAction } from "@/app/actions/contribuable-actions";
import type { TypeTaxe } from "@/lib/models/type-taxe";
import type { Contribuable } from "@/lib/models/contribuable";
import { ContribuableQrDialog } from "@/components/contribuables/contribuable-qr-dialog";

interface ContribuableFormDialogProps {
  availableTaxes: TypeTaxe[];
  trigger?: React.ReactNode;
}

export function ContribuableFormDialog({ availableTaxes, trigger }: ContribuableFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [selectedTaxes, setSelectedTaxes] = useState<string[]>([]);
  const [createdContribuable, setCreatedContribuable] = useState<Contribuable | null>(null);
  const [qrOpen, setQrOpen] = useState(false);

  function toggleTaxe(id: string) {
    setSelectedTaxes((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  }

  function handleSubmit(formData: FormData) {
    selectedTaxes.forEach((id) => formData.append("type_taxe_ids", id));
    startTransition(async () => {
      const result = await createContribuableAction({ success: false, message: "" }, formData);
      if (result.success) {
        notify.success(result.message);
        setOpen(false);
        setSelectedTaxes([]);
        if (result.contribuable) {
          setCreatedContribuable(result.contribuable);
          setQrOpen(true);
        }
      } else {
        notify.error(result.message);
      }
    });
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          {trigger ?? (
            <Button className="gap-1.5">
              <PlusIcon size={16} />
              Nouveau contribuable
            </Button>
          )}
        </DialogTrigger>

        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Nouveau contribuable</DialogTitle>
            <DialogDescription>
              Enregistrez un contribuable directement depuis le back-office.
            </DialogDescription>
          </DialogHeader>

          <form action={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="iuc">IUC</Label>
                <Input
                  id="iuc"
                  name="iuc"
                  placeholder="Auto (ex : SEG-2026-0042)"
                />
                <p className="text-xs text-muted-foreground">Laisser vide pour générer automatiquement.</p>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="nif_cni">NIF / CNI</Label>
                <Input id="nif_cni" name="nif_cni" placeholder="CI-00000000" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nom">Nom complet <span className="text-destructive">*</span></Label>
              <Input id="nom" name="nom" required placeholder="Koné Dramane" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="type_activite">Type d&apos;activité <span className="text-destructive">*</span></Label>
                <Input
                  id="type_activite"
                  name="type_activite"
                  required
                  placeholder="Commerce général"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="zone">Zone</Label>
                <Input id="zone" name="zone" placeholder="Zone Nord" />
              </div>
            </div>

            {availableTaxes.length > 0 && (
              <div className="flex flex-col gap-2">
                <Label>Types de taxes</Label>
                <div className="grid grid-cols-1 gap-1.5 max-h-36 overflow-y-auto rounded-md border border-input p-3">
                  {availableTaxes.map((taxe) => (
                    <label
                      key={taxe.id}
                      className="flex items-center gap-2.5 cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-border accent-primary"
                        checked={selectedTaxes.includes(taxe.id)}
                        onChange={() => toggleTaxe(taxe.id)}
                      />
                      <span className="text-sm flex-1">{taxe.libelle}</span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XOF", maximumFractionDigits: 0 }).format(taxe.montant)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <DialogFooter>
              <Button type="submit" disabled={pending} className="gap-1.5">
                {pending && <Spinner />}
                Enregistrer le contribuable
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {createdContribuable && (
        <ContribuableQrDialog
          contribuableId={createdContribuable.id}
          nom={createdContribuable.nom}
          open={qrOpen}
          onOpenChange={(next) => {
            setQrOpen(next);
            if (!next) setCreatedContribuable(null);
          }}
        />
      )}
    </>
  );
}
