import { AgentScoreChart } from "@/components/pilotage/charts/agent-score-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getAccessToken } from "@/lib/auth/tokens";
import { cached } from "@/lib/cache/server";
import { pilotageService } from "@/lib/services/pilotage";
import { fcfa } from "@/lib/utils";

const getScores = cached(
  (token: string) => pilotageService.scoreAgents(token),
  { key: ["pilotage", "scores-agents"], tags: ["pilotage"], ttl: 120 },
);

export default async function ScoresAgentsPage() {
  const token = await getAccessToken();
  const agents = await getScores(token ?? "").catch(() => []);

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Score des agents</h1>
        <p className="mt-1 text-sm text-muted-foreground">Recouvrement pondéré par le potentiel de la zone — un classement équitable</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Score de recouvrement</CardTitle>
        </CardHeader>
        <CardContent>
          <AgentScoreChart data={agents.map((a) => ({ agent: a.agent, score: a.score }))} />
        </CardContent>
      </Card>

      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rang</TableHead>
              <TableHead>Agent</TableHead>
              <TableHead>Potentiel zone</TableHead>
              <TableHead>Encaissé</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Encaissements</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {agents.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="py-12 text-center text-sm text-muted-foreground">Aucun agent.</TableCell></TableRow>
            ) : (
              agents.map((a) => {
                const pct = Math.round(a.score * 100);
                return (
                  <TableRow key={a.agent_id}>
                    <TableCell className="font-semibold text-primary">#{a.rang}</TableCell>
                    <TableCell className="font-medium text-foreground">{a.agent}</TableCell>
                    <TableCell className="font-mono text-sm tabular-nums">{fcfa(a.potentiel_zone)}</TableCell>
                    <TableCell className="font-mono text-sm tabular-nums">{fcfa(a.encaisse)}</TableCell>
                    <TableCell><Badge variant={pct >= 75 ? "success" : pct >= 50 ? "secondary" : "warning"}>{pct}%</Badge></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{a.nb_encaissements}</TableCell>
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
