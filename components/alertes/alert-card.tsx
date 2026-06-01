"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  FileText,
  MapPin,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Alerte } from "@/lib/models/alerte";
import { ROUTES } from "@/lib/routes";

const TYPE_ICONS: Record<string, LucideIcon> = {
  validation_en_retard: AlertTriangle,
  validation_lente: AlertTriangle,
  encaissement_attente: Wallet,
  patente_retard: FileText,
  patente_en_retard: FileText,
  agent_inactif: Users,
  zone_sans_collecte: MapPin,
};

const TYPE_LABELS: Record<string, string> = {
  validation_en_retard: "Validation en retard",
  validation_lente: "Validation en retard",
  encaissement_attente: "Encaissements en attente",
  patente_retard: "Patente en retard",
  patente_en_retard: "Patente en retard",
  agent_inactif: "Agent inactif",
  zone_sans_collecte: "Zone sans collecte",
};

function getTraiterRoute(type: string): string {
  switch (type) {
    case "validation_en_retard":
    case "validation_lente":
    case "encaissement_attente":
      return `${ROUTES.encaissements}?tab=provisoire`;
    case "agent_inactif":
      return ROUTES.agents;
    case "zone_sans_collecte":
      return ROUTES.carte;
    case "patente_retard":
    case "patente_en_retard":
      return ROUTES.patente;
    default:
      return ROUTES.dashboard;
  }
}

function AlertIcon({ type, className }: { type: string; className?: string }) {
  const Cmp = TYPE_ICONS[type] ?? AlertTriangle;
  return <Cmp aria-hidden="true" className={className} />;
}

interface Props {
  alert: Alerte;
}

export function AlertCard({ alert }: Props) {
  const [dismissed, setDismissed] = useState(false);
  const router = useRouter();

  if (dismissed) return null;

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
          <div className="mb-0.5 flex items-center gap-2 flex-wrap">
            <span className="text-[13px] font-semibold text-foreground">
              {TYPE_LABELS[alert.type] ?? alert.type}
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
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDismissed(true)}
          >
            Ignorer
          </Button>
          <Button
            size="sm"
            className="gap-1"
            onClick={() => router.push(getTraiterRoute(alert.type))}
          >
            Traiter
            <ArrowRight aria-hidden="true" className="size-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
