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
import { createAgentAction, updateAgentAction } from "@/app/actions/agent-actions";
import type { Agent } from "@/lib/models/agent";

const ROLE_OPTIONS = [
  { value: "agent_collecteur", label: "Agent collecteur" },
  { value: "regisseur",        label: "Régisseur" },
  { value: "dgs",              label: "DGS" },
  { value: "maire",            label: "Maire" },
] as const;

interface AgentFormDialogProps {
  agent?: Agent;
  trigger?: React.ReactNode;
}

export function AgentFormDialog({ agent, trigger }: AgentFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [selectedRole, setSelectedRole] = useState<string>(agent?.role ?? "agent_collecteur");
  const isEdit = !!agent;

  function handleSubmit(formData: FormData) {
    const action = isEdit ? updateAgentAction : createAgentAction;
    startTransition(async () => {
      const result = await action({ success: false, message: "" }, formData);
      if (result.success) {
        notify.success(result.message);
        setOpen(false);
      } else {
        notify.error(result.message);
      }
    });
  }

  const isAgent = selectedRole === "agent_collecteur";

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setSelectedRole(agent?.role ?? "agent_collecteur"); }}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button className="gap-1.5">
            <PlusIcon size={16} />
            Nouvel utilisateur
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Modifier l'utilisateur" : "Nouvel utilisateur"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Modifiez les informations de ce compte."
              : "Créez un compte utilisateur pour l'application."}
          </DialogDescription>
        </DialogHeader>

        <form action={handleSubmit} className="flex flex-col gap-4">
          {isEdit && <input type="hidden" name="id" value={agent.id} />}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="nom">Nom *</Label>
            <Input id="nom" name="nom" required defaultValue={agent?.nom ?? ""} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="prenom">Prénom</Label>
            <Input id="prenom" name="prenom" defaultValue={agent?.prenom ?? ""} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email *</Label>
            <Input id="email" name="email" type="email" required defaultValue={agent?.email ?? ""} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">
              {isEdit ? "Nouveau mot de passe (laisser vide pour ne pas changer)" : "Mot de passe *"}
            </Label>
            <Input id="password" name="password" type="password" required={!isEdit} />
          </div>

          {!isEdit && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="role">Rôle *</Label>
              <select
                id="role"
                name="role"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {ROLE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          )}

          {isAgent && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="zones">Zones (séparées par des virgules)</Label>
              <Input
                id="zones"
                name="zones"
                defaultValue={agent?.zones?.join(", ") ?? ""}
                placeholder="Zone Nord, Zone Sud"
              />
            </div>
          )}

          <DialogFooter>
            <Button type="submit" disabled={pending} className="gap-1.5">
              {pending && <Spinner />}
              {isEdit ? "Enregistrer" : "Créer le compte"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
