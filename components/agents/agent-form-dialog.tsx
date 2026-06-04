"use client";

import { useState, useTransition } from "react";
import { Check, Pencil, Plus } from "lucide-react";

import {
  createAgentAction,
  updateAgentAction,
} from "@/app/actions/agent-actions";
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
import type { Agent } from "@/lib/models/agent";
import { notify } from "@/lib/toast";

interface Props {
  agent?: Agent;
}

export function AgentFormDialog({ agent }: Props) {
  const isEdit = Boolean(agent);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const onSubmit = (formData: FormData) => {
    const fn = isEdit ? updateAgentAction : createAgentAction;
    startTransition(async () => {
      const r = await fn({ success: false, message: "" }, formData);
      if (r.success) {
        notify.success(
          isEdit ? "Agent mis à jour" : "Agent créé",
          r.message,
        );
        setOpen(false);
      } else if (r.message) {
        notify.error("Erreur", r.message);
      }
    });
  };

  const trigger = isEdit ? (
    <Button variant="ghost" size="icon-sm" aria-label="Éditer">
      <Pencil className="size-3" aria-hidden="true" />
    </Button>
  ) : (
    <Button size="sm" className="gap-1.5">
      <Plus aria-hidden="true" className="size-3.5" />
      Nouveau compte
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>

      <DialogContent className="max-w-[560px] gap-0 p-0">
        <DialogHeader className="border-b border-border px-6 py-5">
          <DialogTitle className="text-lg font-semibold">
            {isEdit ? "Modifier le compte" : "Nouveau compte"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Mettez à jour les informations du compte"
              : "Créer un compte utilisateur (agent, régisseur, DGS, maire)"}
          </DialogDescription>
        </DialogHeader>

        <form
          id="agent-form"
          action={onSubmit}
          className="flex max-h-[480px] flex-col gap-5 overflow-y-auto px-6 py-6"
        >
          {isEdit && agent ? (
            <input type="hidden" name="id" value={agent.id} />
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="ag-nom" className="mb-2 text-xs">
                Nom <span className="text-destructive">*</span>
              </Label>
              <Input
                id="ag-nom"
                name="nom"
                required
                defaultValue={agent?.nom ?? ""}
              />
            </div>
            <div>
              <Label htmlFor="ag-prenom" className="mb-2 text-xs">
                Prénom(s)
              </Label>
              <Input
                id="ag-prenom"
                name="prenom"
                defaultValue={agent?.prenom ?? ""}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="ag-email" className="mb-2 text-xs">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="ag-email"
                name="email"
                type="email"
                required
                defaultValue={agent?.email ?? ""}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="ag-tel" className="mb-2 text-xs">
                Numéro de téléphone
              </Label>
              <Input
                id="ag-tel"
                name="telephone"
                type="tel"
                placeholder="+225 07 00 00 00 00"
                defaultValue={agent?.telephone ?? ""}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="ag-password" className="mb-2 text-xs">
                Mot de passe{" "}
                {isEdit ? (
                  <span className="text-muted-foreground">
                    (vide = inchangé)
                  </span>
                ) : (
                  <span className="text-destructive">*</span>
                )}
              </Label>
              <Input
                id="ag-password"
                name="password"
                type="password"
                required={!isEdit}
                minLength={isEdit ? undefined : 6}
              />
            </div>
            {!isEdit ? (
              <div>
                <Label htmlFor="ag-role" className="mb-2 text-xs">
                  Rôle
                </Label>
                <select
                  id="ag-role"
                  name="role"
                  defaultValue="agent_collecteur"
                  className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="agent_collecteur">Agent collecteur</option>
                  <option value="regisseur">Régisseur</option>
                  <option value="dgs">DGS</option>
                  <option value="maire">Maire</option>
                </select>
              </div>
            ) : null}
            <div className={isEdit ? "sm:col-span-2" : ""}>
              <Label htmlFor="ag-zones" className="mb-2 text-xs">
                Zones (séparées par des virgules)
              </Label>
              <Input
                id="ag-zones"
                name="zones"
                placeholder="Marché central, Gare routière"
                defaultValue={agent?.zones.join(", ") ?? ""}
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
            form="agent-form"
            disabled={pending}
            className="gap-1.5"
          >
            <Check aria-hidden="true" className="size-3.5" />
            {pending
              ? "Enregistrement…"
              : isEdit
                ? "Enregistrer"
                : "Créer le compte"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
