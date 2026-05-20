import {
  AlertTriangle,
  ArrowRight,
  FileText,
  Filter,
  MapPin,
  Settings,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cached } from "@/lib/cache/server";
import type { Alerte } from "@/lib/models/alerte";
import { alertesService } from "@/lib/services/alertes";

const getAlertes = cached(() => alertesService.getAlertes(), {
  key: ["alertes", "list"],
  tags: ["alertes"],
  ttl: 30,
});

const TYPE_ICONS: Record<string, LucideIcon> = {
  validation_lente: AlertTriangle,
  encaissement_attente: Wallet,
  patente_retard: FileText,
  agent_inactif: Users,
  zone_sans_collecte: MapPin,
};

const TYPE_LABELS: Record<string, string> = {
  validation_lente: "Validation en retard",
  encaissement_attente: "Encaissements en attente",
  patente_retard: "Patente en retard",
  agent_inactif: "Agent inactif",
  zone_sans_collecte: "Zone sans collecte",
};

function labelFor(type: string): string {
  return TYPE_LABELS[type] ?? type;
}

function AlertIcon({
  type,
  className,
}: {
  type: string;
  className?: string;
}) {
  const Cmp = TYPE_ICONS[type] ?? AlertTriangle;
  return <Cmp aria-hidden="true" className={className} />;
}

function AlertCard({ alert }: { alert: Alerte }) {
  const isHigh = alert.severite === "eleve";
  const metaParts: string[] = [];
  if (alert.nb_encaissements !== undefined)
    metaParts.push(`${alert.nb_encaissements} encaissement(s)`);
  if (alert.nb_roles !== undefined) metaParts.push(`${alert.nb_roles} rôle(s)`);
  if (alert.zones && alert.zones.length > 0)
    metaParts.push(`Zones : ${alert.zones.join(", ")}`);
  return (
    <Card className="gap-0 py-4">
      <CardContent className="flex items-start gap-3.5">
        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-md ${
            isHigh
              ? "bg-destructive/10 text-destructive"
              : "bg-warning/15 text-warning-foreground"
          }`}
        >
          <AlertIcon type={alert.type} className="size-[18px]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-0.5 flex items-center gap-2">
            <span className="text-[13px] font-semibold text-foreground">
              {labelFor(alert.type)}
            </span>
            <Badge variant={isHigh ? "destructive" : "warning"}>
              {isHigh ? "Sévérité élevée" : "Sévérité moyenne"}
            </Badge>
          </div>
          <p className="mb-0.5 text-[13px] text-foreground">{alert.message}</p>
          {metaParts.length > 0 ? (
            <p className="text-xs text-muted-foreground">
              {metaParts.join(" · ")}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 gap-1.5">
          <Button variant="outline" size="sm">
            Ignorer
          </Button>
          <Button size="sm" className="gap-1">
            Traiter
            <ArrowRight aria-hidden="true" className="size-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default async function AlertesPage() {
  const { nb_alertes, alertes, horodatage } = await getAlertes();
  const high = alertes.filter((a) => a.severite === "eleve");
  const medium = alertes.filter((a) => a.severite === "moyen");
  const ts = horodatage
    ? new Date(horodatage).toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Alertes système
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {nb_alertes} alerte{nb_alertes > 1 ? "s" : ""} active
            {nb_alertes > 1 ? "s" : ""} · dernière vérification {ts}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Filter aria-hidden="true" className="size-3.5" />
            Filtrer
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Settings aria-hidden="true" className="size-3.5" />
            Préférences
          </Button>
        </div>
      </header>

      <section
        aria-label="Récapitulatif"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <Card className="gap-0 py-4">
          <CardContent>
            <div className="mb-1.5 text-xs text-muted-foreground">
              Total actives
            </div>
            <div className="text-2xl font-bold text-foreground">
              {nb_alertes}
            </div>
          </CardContent>
        </Card>
        <Card className="gap-0 border-l-[3px] border-l-destructive py-4">
          <CardContent>
            <div className="mb-1.5 text-xs text-muted-foreground">
              Sévérité élevée
            </div>
            <div className="text-2xl font-bold text-destructive">
              {high.length}
            </div>
          </CardContent>
        </Card>
        <Card className="gap-0 border-l-[3px] border-l-warning py-4">
          <CardContent>
            <div className="mb-1.5 text-xs text-muted-foreground">
              Sévérité moyenne
            </div>
            <div className="text-2xl font-bold text-warning-foreground">
              {medium.length}
            </div>
          </CardContent>
        </Card>
        <Card className="gap-0 py-4">
          <CardContent>
            <div className="mb-1.5 text-xs text-muted-foreground">
              Dernière vérification
            </div>
            <div className="text-2xl font-bold text-foreground">{ts}</div>
          </CardContent>
        </Card>
      </section>

      {high.length > 0 ? (
        <section aria-labelledby="severity-high">
          <div className="mb-3 flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-4 w-1 rounded-sm bg-destructive"
            />
            <h2
              id="severity-high"
              className="text-sm font-semibold text-foreground"
            >
              Sévérité élevée · {high.length}
            </h2>
          </div>
          <div className="flex flex-col gap-2.5">
            {high.map((a, i) => (
              <AlertCard key={`${a.type}-${i}`} alert={a} />
            ))}
          </div>
        </section>
      ) : null}

      {medium.length > 0 ? (
        <section aria-labelledby="severity-medium">
          <div className="mb-3 flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-4 w-1 rounded-sm bg-warning"
            />
            <h2
              id="severity-medium"
              className="text-sm font-semibold text-foreground"
            >
              Sévérité moyenne · {medium.length}
            </h2>
          </div>
          <div className="flex flex-col gap-2.5">
            {medium.map((a, i) => (
              <AlertCard key={`${a.type}-${i}`} alert={a} />
            ))}
          </div>
        </section>
      ) : null}

      {alertes.length === 0 ? (
        <Card className="py-12">
          <CardContent className="text-center text-sm text-muted-foreground">
            Aucune alerte active. Bravo !
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
