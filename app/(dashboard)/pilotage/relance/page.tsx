import { Phone } from "lucide-react";

import { marquerRelanceAction } from "@/app/actions/relance-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getAccessToken } from "@/lib/auth/tokens";
import { cached } from "@/lib/cache/server";
import { PRIORITE_TONE } from "@/lib/models/pilotage";
import { pilotageService } from "@/lib/services/pilotage";
import { fcfa, formatDateFr } from "@/lib/utils";

const getRelance = cached(
  (token: string) => pilotageService.relance(token, undefined, { limit: 100 }),
  { key: ["pilotage", "relance"], tags: ["pilotage"], ttl: 60 },
);

const STATUT_RELANCE_LABEL: Record<string, string> = {
  a_relancer: "À relancer", relance: "Relancé", promesse: "Promesse", paye: "Payé", injoignable: "Injoignable", ignore: "Ignoré",
};

export default async function RelancePage() {
  const token = await getAccessToken();
  const list = await getRelance(token ?? "").catch(() => []);

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Plan de relance</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {list.length} contribuable(s) prioritaire(s), triés par manque à gagner
        </p>
      </header>

      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Contribuable</TableHead>
              <TableHead>Zone</TableHead>
              <TableHead>Manque</TableHead>
              <TableHead>Dernier paiement</TableHead>
              <TableHead>Priorité</TableHead>
              <TableHead>Motif</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="py-12 text-center text-sm text-muted-foreground">Aucune relance nécessaire.</TableCell></TableRow>
            ) : (
              list.map((r) => (
                <TableRow key={r.contribuable_id}>
                  <TableCell>
                    <div className="text-[13px] font-medium text-foreground">{r.nom}</div>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="font-mono">{r.iuc}</span>
                      {r.telephone ? (
                        <span className="inline-flex items-center gap-0.5"><Phone className="size-2.5" aria-hidden="true" />{r.telephone}</span>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{r.zone}</TableCell>
                  <TableCell className="font-mono text-sm font-semibold tabular-nums text-foreground">{fcfa(r.manque_a_gagner)}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{formatDateFr(r.dernier_paiement)}</TableCell>
                  <TableCell><Badge variant={PRIORITE_TONE[r.priorite] ?? "secondary"}>{r.priorite}</Badge></TableCell>
                  <TableCell className="max-w-[220px] text-xs text-muted-foreground">
                    {r.motif}
                    {r.statut_relance ? <span className="ml-1 text-primary">· {STATUT_RELANCE_LABEL[r.statut_relance] ?? r.statut_relance}</span> : null}
                  </TableCell>
                  <TableCell className="text-right">
                    <form action={marquerRelanceAction}>
                      <input type="hidden" name="contribuable_id" value={r.contribuable_id} />
                      <input type="hidden" name="statut" value="relance" />
                      <input type="hidden" name="canal" value="terrain" />
                      <Button type="submit" variant="outline" size="sm">Marquer relancé</Button>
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
