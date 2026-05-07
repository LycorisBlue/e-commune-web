import { redirect } from "next/navigation";
import { ShieldCheckIcon, ShieldOffIcon, PlusIcon, MapPinIcon, MailIcon, PencilIcon } from "lucide-react";

import { agentsService } from "@/lib/services/agents";
import { getSession } from "@/lib/auth/session";
import { ROUTES } from "@/lib/routes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { AgentFormDialog } from "@/components/agents/agent-form-dialog";
import { toggleAgentAction } from "@/app/actions/agent-actions";

const currencyFmt = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "XOF",
  maximumFractionDigits: 0,
});

const ROLE_LABELS: Record<string, string> = {
  agent_collecteur: "Agent collecteur",
  regisseur: "Régisseur",
  dgs: "DGS",
  maire: "Maire",
};

export default async function AgentsPage() {
  const session = await getSession();
  if (!session || session.user.role !== "regisseur") {
    redirect(ROUTES.dashboard);
  }

  const { data: agents } = await agentsService.list({ limit: 100 });

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Équipe</h1>
          <p className="text-sm text-muted-foreground">
            {agents.length} utilisateur{agents.length > 1 ? "s" : ""} enregistré{agents.length > 1 ? "s" : ""}
          </p>
        </div>
        <AgentFormDialog
          trigger={
            <Button className="gap-1.5">
              <PlusIcon size={16} />
              Nouvel utilisateur
            </Button>
          }
        />
      </div>

      {agents.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={ShieldCheckIcon}
              title="Aucun utilisateur enregistré"
              description="Créez le premier compte utilisateur de l'équipe."
              action={<AgentFormDialog />}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent) => (
            <Card key={agent.id} className={agent.actif ? "" : "opacity-60"}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold text-sm">
                      {agent.nom.charAt(0)}{agent.prenom?.charAt(0) ?? ""}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">
                        {agent.nom} {agent.prenom ?? ""}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <MailIcon size={10} />
                        {agent.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant={agent.actif ? "success" : "secondary"}>
                      {agent.actif ? "Actif" : "Inactif"}
                    </Badge>
                    <Badge variant="outline" className="text-[10px] h-4 px-1.5">
                      {ROLE_LABELS[agent.role] ?? agent.role}
                    </Badge>
                  </div>
                </div>

                {agent.zones.length > 0 && (
                  <div className="flex items-start gap-1.5 mb-3">
                    <MapPinIcon size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                    <div className="flex flex-wrap gap-1">
                      {agent.zones.map((z) => (
                        <span key={z} className="inline-block text-[10px] bg-muted rounded px-1.5 py-0.5">
                          {z}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {agent.stats_jour && (
                  <div className="flex items-center justify-between text-xs bg-muted/50 rounded-lg p-2.5 mb-2">
                    <span className="text-muted-foreground">Aujourd&apos;hui</span>
                    <span className="font-semibold tabular-nums">
                      {agent.stats_jour.nb_encaissements} collecte(s) · {currencyFmt.format(agent.stats_jour.total_encaisse)}
                    </span>
                  </div>
                )}

                <div className="flex gap-2 pt-2 border-t border-border">
                  <AgentFormDialog
                    agent={agent}
                    trigger={
                      <Button variant="outline" size="sm" className="h-8 text-xs">
                        <PencilIcon size={12} className="mr-1" />
                        Modifier
                      </Button>
                    }
                  />
                  <form action={toggleAgentAction}>
                    <input type="hidden" name="id" value={agent.id} />
                    <input type="hidden" name="actif" value={String(agent.actif)} />
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      className={`h-8 text-xs gap-1 ${agent.actif ? "text-destructive border-destructive/30 hover:bg-destructive/10" : "text-success border-success/30 hover:bg-success/10"}`}
                    >
                      {agent.actif ? (
                        <>
                          <ShieldOffIcon size={12} />
                          Désactiver
                        </>
                      ) : (
                        <>
                          <ShieldCheckIcon size={12} />
                          Réactiver
                        </>
                      )}
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
