import { redirect } from "next/navigation";
import { AlertTriangleIcon, ClockIcon, MapPinIcon, FileWarningIcon, ShieldCheckIcon } from "lucide-react";

import { alertesService } from "@/lib/services/alertes";
import { getSession } from "@/lib/auth/session";
import { ROUTES } from "@/lib/routes";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

const ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  agent_inactif: ClockIcon,
  validation_en_retard: AlertTriangleIcon,
  zone_sans_collecte: MapPinIcon,
  patente_en_retard: FileWarningIcon,
};

const SEVERITE_VARIANTS: Record<string, "destructive" | "warning"> = {
  eleve: "destructive",
  moyen: "warning",
};

export default async function AlertesPage() {
  const session = await getSession();
  if (!session?.user?.role || !["maire", "dgs", "regisseur"].includes(session.user.role)) {
    redirect(ROUTES.dashboard);
  }

  const { alertes, nb_alertes, horodatage } = await alertesService.getAlertes();

  const elevees = alertes.filter((a) => a.severite === "eleve");
  const moyennes = alertes.filter((a) => a.severite !== "eleve");

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Alertes</h1>
        <p className="text-sm text-muted-foreground">
          {nb_alertes} alerte{nb_alertes > 1 ? "s" : ""} détectée{nb_alertes > 1 ? "s" : ""}
          {" · "}
          Dernière vérification : {new Date(horodatage).toLocaleString("fr-FR")}
        </p>
      </div>

      {alertes.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={ShieldCheckIcon}
              title="Aucune alerte en cours"
              description="Tous les indicateurs sont au vert. Le système fonctionne normalement."
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Alertes élevées */}
          {elevees.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="destructive" className="text-xs">{elevees.length} critique{elevees.length > 1 ? "s" : ""}</Badge>
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Nécessite une action</span>
              </div>
              <div className="grid gap-3">
                {elevees.map((alerte, i) => {
                  const Icon = ICONS[alerte.type] ?? AlertTriangleIcon;
                  return (
                    <Card key={`high-${i}`} className="border-l-4 border-l-destructive">
                      <CardContent className="flex items-start gap-3 pt-4">
                        <div className="flex size-9 items-center justify-center rounded-full bg-destructive/10 shrink-0">
                          <Icon size={18} className="text-destructive" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="destructive">Élevée</Badge>
                            <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
                              {alerte.type.replace(/_/g, " ")}
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed">{alerte.message}</p>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Alertes moyennes */}
          {moyennes.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="warning" className="text-xs">{moyennes.length} information{moyennes.length > 1 ? "s" : ""}</Badge>
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">À surveiller</span>
              </div>
              <div className="grid gap-3">
                {moyennes.map((alerte, i) => {
                  const Icon = ICONS[alerte.type] ?? AlertTriangleIcon;
                  return (
                    <Card key={`med-${i}`} className="border-l-4 border-l-warning">
                      <CardContent className="flex items-start gap-3 pt-4">
                        <div className="flex size-9 items-center justify-center rounded-full bg-warning/10 shrink-0">
                          <Icon size={18} className="text-warning-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="warning">Moyenne</Badge>
                            <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
                              {alerte.type.replace(/_/g, " ")}
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed">{alerte.message}</p>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
