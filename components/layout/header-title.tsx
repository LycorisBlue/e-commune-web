"use client";

import { usePathname } from "next/navigation";
import { ROUTES } from "@/lib/routes";

const PAGE_TITLES: Record<string, string> = {
  [ROUTES.dashboard]: "Tableau de bord",
  [ROUTES.encaissements]: "Encaissements",
  [ROUTES.contribuables]: "Contribuables",
  [ROUTES.agents]: "Agents collecteurs",
  [ROUTES.patente]: "Rôles de Patente",
  [ROUTES.taxes]: "Types de taxes",
  [ROUTES.alertes]: "Alertes",
  [ROUTES.auditLogs]: "Journal d'audit",
  [ROUTES.carte]: "Cartographie",
  [ROUTES.account]: "Mon compte",
};

export function HeaderTitle() {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] ?? "";

  if (!title) return null;

  return (
    <span className="text-sm font-medium text-muted-foreground">{title}</span>
  );
}
