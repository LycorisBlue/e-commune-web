import { LayoutDashboardIcon, type LucideIcon } from "lucide-react";

import { ROUTES } from "@/lib/routes";

/**
 * Configuration de la navigation latérale.
 *
 * Fork ce fichier au début de chaque projet pour définir les sections / items
 * spécifiques à votre dashboard. Le composant `<SidebarNav />` itère sur
 * `NAV_SECTIONS` et rend automatiquement chaque section.
 *
 * Convention :
 *   - 1 section = 1 thème métier (ex: "Plateforme", "Activité", "Supervision")
 *   - 1 item = 1 page de premier niveau (idéalement 4-6 max par section)
 *   - Toujours pointer vers une route déclarée dans `@/lib/routes` (ROUTES.*)
 *     OU utiliser un path littéral si la route est très spécifique
 */

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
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
      },
    ],
  },
];
