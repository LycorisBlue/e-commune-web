import { ZoneEcartChart } from "@/components/pilotage/charts/zone-ecart-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getAccessToken } from "@/lib/auth/tokens";
import { cached } from "@/lib/cache/server";
import { pilotageService } from "@/lib/services/pilotage";
import { fcfa } from "@/lib/utils";

const getEcarts = cached(
  (token: string) => pilotageService.ecartsZone(token),
  { key: ["pilotage", "ecarts-zone"], tags: ["pilotage"], ttl: 120 },
);

export default async function EcartsZonePage() {
  const token = await getAccessToken();
  const zones = await getEcarts(token ?? "").catch(() => []);

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Écarts par zone</h1>
        <p className="mt-1 text-sm text-muted-foreground">Potentiel vs réalisé, par zone géographique</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Potentiel vs encaissé</CardTitle>
        </CardHeader>
        <CardContent>
          <ZoneEcartChart data={zones.map((z) => ({ zone: z.zone, potentiel: z.potentiel, encaisse: z.encaisse }))} />
        </CardContent>
      </Card>

      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Zone</TableHead>
              <TableHead>Potentiel</TableHead>
              <TableHead>Encaissé</TableHead>
              <TableHead>Manque</TableHead>
              <TableHead>Taux</TableHead>
              <TableHead>Actifs / Retard</TableHead>
              <TableHead>Agent</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {zones.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="py-12 text-center text-sm text-muted-foreground">Aucune donnée.</TableCell></TableRow>
            ) : (
              zones.map((z) => {
                const pct = Math.round(z.taux_recouvrement * 100);
                return (
                  <TableRow key={z.zone}>
                    <TableCell className="font-medium text-foreground">{z.zone}</TableCell>
                    <TableCell className="font-mono text-sm tabular-nums">{fcfa(z.potentiel)}</TableCell>
                    <TableCell className="font-mono text-sm tabular-nums">{fcfa(z.encaisse)}</TableCell>
                    <TableCell className="font-mono text-sm tabular-nums text-muted-foreground">{fcfa(z.manque_a_gagner)}</TableCell>
                    <TableCell><Badge variant={pct >= 75 ? "success" : pct >= 50 ? "secondary" : "warning"}>{pct}%</Badge></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{z.nb_actifs} / {z.nb_en_retard}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{z.agent_responsable ?? "—"}</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
