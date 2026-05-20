import { Download, MapPin, MoreVertical } from "lucide-react";

import { AgentFormDialog } from "@/components/agents/agent-form-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cached } from "@/lib/cache/server";
import { agentsService } from "@/lib/services/agents";
import { fcfa } from "@/lib/utils";

const getAgents = cached(() => agentsService.list({ page: 1, limit: 100 }), {
  key: ["agents", "list"],
  tags: ["agents_list"],
  ttl: 60,
});

const ROLE_LABEL: Record<string, { label: string; classes: string }> = {
  maire: { label: "Maire", classes: "bg-muted text-foreground" },
  dgs: { label: "DGS", classes: "bg-secondary text-secondary-foreground" },
  regisseur: { label: "Régisseur", classes: "bg-primary/10 text-primary" },
  agent_collecteur: { label: "Agent", classes: "bg-primary/5 text-primary" },
};

function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default async function AgentsPage() {
  const { data: team, total } = await getAgents();

  const stats = {
    total,
    maire: team.filter((m) => m.role === "maire").length,
    dgs: team.filter((m) => m.role === "dgs").length,
    regisseur: team.filter((m) => m.role === "regisseur").length,
    agents: team.filter((m) => m.role === "agent_collecteur").length,
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Équipe
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Comptes utilisateurs · {total} membre{total > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Download aria-hidden="true" className="size-3.5" />
            Exporter
          </Button>
          <AgentFormDialog />
        </div>
      </header>

      <section
        aria-label="Statistiques"
        className="grid grid-cols-2 gap-3 lg:grid-cols-5"
      >
        {[
          { label: "Total comptes", value: String(stats.total) },
          { label: "Maire", value: String(stats.maire) },
          { label: "DGS", value: String(stats.dgs) },
          {
            label: "Régisseurs",
            value: String(stats.regisseur),
            tone: "text-primary",
          },
          { label: "Agents", value: String(stats.agents) },
        ].map((s) => (
          <Card key={s.label} className="gap-0 py-3.5">
            <CardContent>
              <div className="mb-1 text-[11px] text-muted-foreground">
                {s.label}
              </div>
              <div
                className={`text-[22px] font-bold ${s.tone ?? "text-foreground"}`}
              >
                {s.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Membre</TableHead>
              <TableHead>Rôle</TableHead>
              <TableHead>Zone(s) assignée(s)</TableHead>
              <TableHead className="text-right">Collecté · jour</TableHead>
              <TableHead className="text-right">Contribuables</TableHead>
              <TableHead>État</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {team.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  Aucun agent. Créez le premier compte.
                </TableCell>
              </TableRow>
            ) : (
              team.map((m) => {
                const rb = ROLE_LABEL[m.role] ?? {
                  label: m.role,
                  classes: "bg-muted text-foreground",
                };
                const fullName = `${m.prenom ?? ""} ${m.nom}`.trim();
                const collecte = m.stats_jour?.total_encaisse ?? 0;
                const nbContrib = m.nb_contribuables ?? 0;
                const isActif = !!m.actif;
                return (
                  <TableRow key={m.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="inline-flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
                        >
                          {initialsOf(fullName)}
                        </span>
                        <div>
                          <div className="text-[13px] font-medium text-foreground">
                            {fullName}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {m.email}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-sm border border-transparent px-2 py-0.5 text-xs font-medium ${rb.classes}`}
                      >
                        {rb.label}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs">
                      {m.zones.length > 0 ? (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin
                            aria-hidden="true"
                            className="size-3 text-muted-foreground/70"
                          />
                          {m.zones.join(", ")}
                        </span>
                      ) : (
                        <span className="text-muted-foreground/70">—</span>
                      )}
                    </TableCell>
                    <TableCell
                      className={`text-right font-mono text-xs ${
                        collecte > 0
                          ? "font-semibold text-foreground"
                          : "text-muted-foreground/70"
                      }`}
                    >
                      {collecte > 0 ? fcfa(collecte) : "—"}
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {nbContrib > 0 ? nbContrib : "—"}
                    </TableCell>
                    <TableCell>
                      {isActif ? (
                        <span className="inline-flex items-center gap-1.5 text-xs">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-success"
                          />
                          Actif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-muted-foreground/50"
                          />
                          Désactivé
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <AgentFormDialog agent={m} />
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Plus"
                        >
                          <MoreVertical
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        </Button>
                      </div>
                    </TableCell>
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
