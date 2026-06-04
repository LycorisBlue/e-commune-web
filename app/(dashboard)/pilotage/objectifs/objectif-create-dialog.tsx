"use client";

import { useState, useTransition } from "react";
import { Check, Plus } from "lucide-react";

import { createObjectifAction } from "@/app/actions/objectif-actions";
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

interface Opt { id: string; label: string }

const selectClass =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function ObjectifCreateDialog({ taxes, agents }: { taxes: Opt[]; agents: Opt[] }) {
  const [open, setOpen] = useState(false);
  const [portee, setPortee] = useState("commune");
  const [pending, startTransition] = useTransition();
  const annee = new Date().getFullYear();

  const onSubmit = (formData: FormData) => {
    startTransition(async () => {
      const r = await createObjectifAction({ success: false, message: "" }, formData);
      if (r.success) { notify.success("Objectif enregistré", r.message); setOpen(false); }
      else if (r.message) notify.error("Erreur", r.message);
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5"><Plus className="size-3.5" aria-hidden="true" /> Nouvel objectif</Button>
      </DialogTrigger>
      <DialogContent className="max-w-[520px] gap-0 p-0">
        <DialogHeader className="border-b border-border px-6 py-5">
          <DialogTitle className="text-lg font-semibold">Nouvel objectif de recouvrement</DialogTitle>
          <DialogDescription>Définir une cible par commune, zone, type de taxe ou agent</DialogDescription>
        </DialogHeader>

        <form id="objectif-form" action={onSubmit} className="flex flex-col gap-4 px-6 py-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="ob-portee" className="mb-2 text-xs">Portée</Label>
              <select id="ob-portee" name="portee" value={portee} onChange={(e) => setPortee(e.target.value)} className={selectClass}>
                <option value="commune">Commune</option>
                <option value="zone">Zone</option>
                <option value="type_taxe">Type de taxe</option>
                <option value="agent">Agent</option>
              </select>
            </div>
            <div>
              <Label htmlFor="ob-annee" className="mb-2 text-xs">Année</Label>
              <Input id="ob-annee" name="annee" type="number" defaultValue={annee} min="2000" max="2100" required />
            </div>

            {portee === "zone" ? (
              <div className="sm:col-span-2">
                <Label htmlFor="ob-zone" className="mb-2 text-xs">Zone</Label>
                <Input id="ob-zone" name="zone_nom" placeholder="Marché Central" required />
              </div>
            ) : null}
            {portee === "type_taxe" ? (
              <div className="sm:col-span-2">
                <Label htmlFor="ob-taxe" className="mb-2 text-xs">Type de taxe</Label>
                <select id="ob-taxe" name="type_taxe_id" className={selectClass} required>
                  <option value="">— choisir —</option>
                  {taxes.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </div>
            ) : null}
            {portee === "agent" ? (
              <div className="sm:col-span-2">
                <Label htmlFor="ob-agent" className="mb-2 text-xs">Agent</Label>
                <select id="ob-agent" name="agent_id" className={selectClass} required>
                  <option value="">— choisir —</option>
                  {agents.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                </select>
              </div>
            ) : null}

            <div>
              <Label htmlFor="ob-periode" className="mb-2 text-xs">Période</Label>
              <select id="ob-periode" name="periode" defaultValue="annee" className={selectClass}>
                <option value="annee">Annuel</option>
                <option value="T1">T1</option>
                <option value="T2">T2</option>
                <option value="T3">T3</option>
                <option value="T4">T4</option>
              </select>
            </div>
            <div>
              <Label htmlFor="ob-montant" className="mb-2 text-xs">Montant cible (FCFA)</Label>
              <Input id="ob-montant" name="montant_cible" type="number" min="0" step="1000" defaultValue={0} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="ob-taux" className="mb-2 text-xs">Ou taux cible (%) — si montant à 0</Label>
              <Input id="ob-taux" name="taux_cible" type="number" min="0" max="100" step="1" placeholder="80" />
            </div>
          </div>
        </form>

        <DialogFooter className="border-t border-border px-6 py-4">
          <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={pending}>Annuler</Button>
          <Button type="submit" form="objectif-form" disabled={pending} className="gap-1.5">
            <Check className="size-3.5" aria-hidden="true" /> {pending ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
