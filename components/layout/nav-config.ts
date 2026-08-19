import {
  BanknoteIcon,
  BellIcon,
  // CalendarDaysIcon,
  FileDownIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  GaugeIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  MapIcon,
  MapPinIcon,
  // MegaphoneIcon,
  ReceiptIcon,
  // SlidersHorizontalIcon,
  TargetIcon,
  TriangleAlertIcon,
  TrophyIcon,
  UserCheckIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

import { ROUTES } from "@/lib/routes";
import type { UserRole } from "@/lib/models/user";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles?: UserRole[];
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Vue d'ensemble",
    items: [
      {
        label: "Tableau de bord",
        href: ROUTES.dashboard,
        icon: LayoutDashboardIcon,
        roles: ["maire", "dgs", "regisseur"],
      },
      {
        label: "Cartographie",
        href: ROUTES.carte,
        icon: MapIcon,
        roles: ["maire", "dgs"],
      },
    ],
  },
  {
    label: "Pilotage fiscal",
    items: [
      { label: "Synthèse prévisionnelle", href: ROUTES.pilotage.synthese, icon: GaugeIcon, roles: ["maire", "dgs", "regisseur"] },
      { label: "Écarts par zone", href: ROUTES.pilotage.ecartsZone, icon: MapPinIcon, roles: ["maire", "dgs", "regisseur"] },
      { label: "Score des agents", href: ROUTES.pilotage.scoresAgents, icon: TrophyIcon, roles: ["maire", "dgs", "regisseur"] },
      // ponytail: 3 onglets masques du menu (pages toujours accessibles par URL) - decommenter pour les reafficher
      // { label: "Plan de relance", href: ROUTES.pilotage.relance, icon: MegaphoneIcon, roles: ["maire", "dgs", "regisseur"] },
      // { label: "Calendrier fiscal", href: ROUTES.pilotage.calendrier, icon: CalendarDaysIcon, roles: ["maire", "dgs", "regisseur"] },
      // { label: "Simulateur", href: ROUTES.pilotage.simulateur, icon: SlidersHorizontalIcon, roles: ["maire", "dgs", "regisseur"] },
      { label: "Anomalies", href: ROUTES.pilotage.anomalies, icon: TriangleAlertIcon, roles: ["maire", "dgs", "regisseur"] },
      { label: "Rapports", href: ROUTES.pilotage.rapports, icon: FileSpreadsheetIcon, roles: ["maire", "dgs", "regisseur"] },
      { label: "Objectifs", href: ROUTES.pilotage.objectifs, icon: TargetIcon, roles: ["dgs", "regisseur"] },
    ],
  },
  {
    label: "Contribuables",
    items: [
      {
        label: "Liste contribuables",
        href: ROUTES.contribuables,
        icon: UserCheckIcon,
        roles: ["maire", "dgs", "regisseur"],
      },
    ],
  },
  {
    label: "Finances",
    items: [
      {
        label: "Encaissements",
        href: ROUTES.encaissements,
        icon: ReceiptIcon,
        roles: ["regisseur", "dgs", "maire"],
      },
      {
        label: "Export SIGCOT",
        href: ROUTES.exportSigcot,
        icon: FileDownIcon,
        roles: ["regisseur"],
      },
    ],
  },
  {
    label: "Taxes & Impôts",
    items: [
      {
        label: "Types de taxes",
        href: ROUTES.taxes,
        icon: BanknoteIcon,
        roles: ["regisseur", "dgs"],
      },
      {
        label: "Patente",
        href: ROUTES.patente,
        icon: FileTextIcon,
        roles: ["regisseur"],
      },
    ],
  },
  {
    label: "Gestion",
    items: [
      {
        label: "Équipe",
        href: ROUTES.agents,
        icon: UsersIcon,
        roles: ["regisseur", "dgs"],
      },
      {
        label: "Alertes",
        href: ROUTES.alertes,
        icon: BellIcon,
        roles: ["maire", "dgs", "regisseur"],
      },
      {
        label: "Audit",
        href: ROUTES.auditLogs,
        icon: HistoryIcon,
        roles: ["regisseur", "dgs"],
      },
    ],
  },
];

export function getFilteredNavSections(userRole?: UserRole): NavSection[] {
  if (!userRole) return [];

  return NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter(
      (item) => !item.roles || item.roles.includes(userRole)
    ),
  })).filter((section) => section.items.length > 0);
}
