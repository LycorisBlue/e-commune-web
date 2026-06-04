import { Trash2 } from "lucide-react";

import { deleteObjectifAction } from "@/app/actions/objectif-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getAccessToken } from "@/lib/auth/tokens";
import { cached } from "@/lib/cache/server";
import { PORTEE_LABELS, type ObjectifPortee } from "@/lib/models/objectif";
import { agentsService } from "@/lib/services/agents";
import { objectifsService } from "@/lib/services/objectifs";
import { typesTaxesService } from "@/lib/services/types-taxes";
import { fcfa } from "@/lib/utils";

import { ObjectifCreateDialog } from "./objectif-create-dialog";

const getObjectifs = cached(
  (token: string) => objectifsService.list(token),
  { key: ["objectifs", "list"], tags: ["objectifs"], ttl: 300 },
);

export default async function ObjectifsPage() {
  const token = await getAccessToken();
  const tk = token ?? "";
  const [objectifs, taxes, agentsRes] = await Promise.all([
    getObjectifs(tk).catch(() => []),
    typesTaxesService.list(false, tk).catch(() => []),
    agentsService.list({ limit: 100 }, tk).catch(() => ({ data: [], total: 0, page: 1, limit: 100 })),
  ]);

  const taxeOpts = taxes.map((t) => ({ id: t.id, label: t.libelle }));
  const agentOpts = agentsRes.data
    .filter((a) => a.role === "agent_collecteur")
    .map((a) => ({ id: a.id, label: `${a.nom} ${a.prenom ?? ""}`.trim() }));

  const cibleLabel = (o: (typeof objectifs)[number]): string => {
    if (o.portee === "zone") return o.zone_nom ?? "—";
    if (o.portee === "type_taxe") return o.type_taxe_libelle ?? o.type_taxe_id ?? "—";
    if (o.portee === "agent") return o.agent_nom ?? o.agent_id ?? "—";
    return "Toute la commune";
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Objectifs de recouvrement</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {objectifs.length} objectif(s) · sans objectif, le potentiel × 85% sert de cible par défaut
          </p>
        </div>
        <ObjectifCreateDialog taxes={taxeOpts} agents={agentOpts} />
      </header>

      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Portée</TableHead>
              <TableHead>Cible</TableHead>
              <TableHead>Année</TableHead>
              <TableHead>Période</TableHead>
              <TableHead>Montant cible</TableHead>
              <TableHead>Taux cible</TableHead>
              <TableHead className="text-right"><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {objectifs.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="py-12 text-center text-sm text-muted-foreground">Aucun objectif. Créez-en un pour piloter les cibles.</TableCell></TableRow>
            ) : (
              objectifs.map((o) => (
                <TableRow key={o.id}>
                  <TableCell><Badge variant="secondary">{PORTEE_LABELS[o.portee as ObjectifPortee] ?? o.portee}</Badge></TableCell>
                  <TableCell className="text-[13px] font-medium text-foreground">{cibleLabel(o)}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{o.annee}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{o.periode}</TableCell>
                  <TableCell className="font-mono text-sm tabular-nums">{o.montant_cible > 0 ? fcfa(o.montant_cible) : "—"}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{o.taux_cible != null ? `${Math.round(o.taux_cible * 100)}%` : "—"}</TableCell>
                  <TableCell className="text-right">
                    <form action={deleteObjectifAction}>
                      <input type="hidden" name="id" value={o.id} />
                      <Button type="submit" variant="ghost" size="icon-sm" aria-label="Supprimer">
                        <Trash2 className="size-3.5 text-destructive" aria-hidden="true" />
                      </Button>
                    </form>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
