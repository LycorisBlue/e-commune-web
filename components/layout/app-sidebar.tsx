import Link from "next/link";
import { LayoutGridIcon } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { ROUTES } from "@/lib/routes";
import type { UserRole } from "@/lib/models/user";

import { SidebarNav } from "./sidebar-nav";

export function AppSidebar({ userRole }: { userRole?: UserRole }) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link
          href={ROUTES.dashboard}
          className="flex items-center gap-2 px-2 py-1.5 text-sidebar-foreground"
        >
          <div className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <LayoutGridIcon className="size-4" aria-hidden="true" />
          </div>
          <div className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-semibold">E-Commune</span>
            <span className="text-xs text-sidebar-foreground/70">
              Mairie de Séguéla
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarNav userRole={userRole} />
      </SidebarContent>

      <SidebarFooter>
        <p className="px-2 py-1 text-xs text-sidebar-foreground/60 group-data-[collapsible=icon]:hidden">
          © {new Date().getFullYear()}
        </p>
      </SidebarFooter>
    </Sidebar>
  );
}
