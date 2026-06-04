"use client";

import { useActionState } from "react";
import { Play } from "lucide-react";

import { runSimulationAction, type SimulationState } from "@/app/actions/simulateur-actions";
import { SimulationChart } from "@/components/pilotage/charts/simulation-chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fcfa } from "@/lib/utils";

const initial: SimulationState = { simulation: null, error: null };
const selectClass =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function SimulateurForm() {
  const [state, formAction, pending] = useActionState(runSimulationAction, initial);
  const sim = state.simulation;

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[360px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Hypothèses</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="flex flex-col gap-4">
            <div>
              <Label htmlFor="sim-croissance" className="mb-2 text-xs">Croissance contribuables (%)</Label>
              <Input id="sim-croissance" name="croissance_contribuables_pct" type="number" step="1" placeholder="10" />
            </div>
            <div>
              <Label htmlFor="sim-taux" className="mb-2 text-xs">Taux de recouvrement cible (%)</Label>
              <Input id="sim-taux" name="taux_recouvrement_cible_pct" type="number" min="0" max="100" step="1" placeholder="80" />
            </div>
            <div>
              <Label htmlFor="sim-ajust" className="mb-2 text-xs">Ajustement des montants (%)</Label>
              <Input id="sim-ajust" name="ajustement_montants_pct" type="number" step="1" placeholder="0" />
            </div>
            <div className="rounded-md border border-border p-3">
              <p className="mb-2 text-[11px] font-semibold uppercase text-muted-foreground">Nouvelle taxe (optionnel)</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="nt-montant" className="mb-1 text-xs">Montant</Label>
                  <Input id="nt-montant" name="nt_montant" type="number" min="0" placeholder="2000" />
                </div>
                <div>
                  <Label htmlFor="nt-nb" className="mb-1 text-xs">Contribuables</Label>
                  <Input id="nt-nb" name="nt_nb" type="number" min="0" placeholder="120" />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="nt-freq" className="mb-1 text-xs">Fréquence</Label>
                  <select id="nt-freq" name="nt_frequence" defaultValue="mensuel" className={selectClass}>
                    <option value="journalier">Journalier</option>
                    <option value="mensuel">Mensuel</option>
                    <option value="annuel">Annuel</option>
                  </select>
                </div>
              </div>
            </div>
            <Button type="submit" disabled={pending} className="gap-1.5">
              <Play className="size-3.5" aria-hidden="true" />
              {pending ? "Simulation…" : "Lancer la simulation"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Résultat</CardTitle>
        </CardHeader>
        <CardContent>
          {state.error ? (
            <p className="text-sm text-destructive">{state.error}</p>
          ) : !sim ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Renseignez des hypothèses puis lancez la simulation.</p>
          ) : (
            <div className="flex flex-col gap-4">
              <SimulationChart reference={sim.reference.projection_fin_exercice} simulation={sim.simulation.encaissement_attendu} />
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-md border border-border p-3">
                  <dt className="text-[11px] text-muted-foreground">Potentiel simulé</dt>
                  <dd className="text-sm font-semibold text-foreground">{fcfa(sim.simulation.potentiel)}</dd>
                </div>
                <div className="rounded-md border border-border p-3">
                  <dt className="text-[11px] text-muted-foreground">Encaissement attendu</dt>
                  <dd className="text-sm font-semibold text-foreground">{fcfa(sim.simulation.encaissement_attendu)}</dd>
                </div>
                <div className="col-span-2 rounded-md border border-primary/15 bg-primary/5 p-3">
                  <dt className="text-[11px] text-primary/80">Gain vs projection actuelle</dt>
                  <dd className="text-lg font-bold text-primary">{fcfa(sim.simulation.gain_vs_projection)}</dd>
                </div>
              </dl>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
