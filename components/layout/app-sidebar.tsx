"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2Icon } from "lucide-react";

import { ROUTES } from "@/lib/routes";
import type { UserRole } from "@/lib/models/user";
import { cn } from "@/lib/utils";

import { getFilteredNavSections } from "./nav-config";

interface AppSidebarProps {
  className?: string;
  onNavigate?: () => void;
  userRole?: UserRole;
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebar({ className, onNavigate, userRole }: AppSidebarProps) {
  const pathname = usePathname();
  const sections = getFilteredNavSections(userRole);

  return (
    <aside
      className={cn(
        "flex h-full w-64 shrink-0 flex-col bg-sidebar bg-[linear-gradient(178deg,var(--sidebar),var(--sidebar-end))] text-sidebar-foreground",
        className,
      )}
    >
      <Link
        href={ROUTES.dashboard}
        onClick={onNavigate}
        className="flex items-center gap-3 px-5 pb-4 pt-5"
      >
        <span
          aria-hidden="true"
          className="flex size-[34px] shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10"
        >
          <Building2Icon className="size-[18px] text-sidebar-primary" />
        </span>
        <span className="flex flex-col leading-tight whitespace-nowrap">
          <span
            className="text-[17px] font-semibold tracking-tight"
            style={{ fontFamily: "var(--font-display), serif" }}
          >
            E-Commune
          </span>
          <span className="text-[11px] font-medium text-white/50">
            Mairie de Séguéla
          </span>
        </span>
      </Link>

      <div className="mx-5 h-px bg-white/10" aria-hidden="true" />

      <nav
        aria-label="Navigation principale"
        className="flex-1 overflow-y-auto py-2"
      >
        {sections.map((section) => (
          <div key={section.label}>
            <div className="px-5 pb-2 pt-4 text-[10.5px] font-bold uppercase tracking-[0.12em] text-white/40">
              {section.label}
            </div>
            <ul>
              {section.items.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative mx-3 my-px flex items-center gap-3 rounded-sm px-3 py-[9px] text-[13.5px] font-medium whitespace-nowrap transition-colors",
                        active
                          ? "bg-white/10 font-semibold text-white"
                          : "text-white/70 hover:bg-white/[0.07] hover:text-white",
                      )}
                    >
                      {active ? (
                        <span
                          aria-hidden="true"
                          className="absolute -left-3 bottom-2 top-2 w-[3px] rounded-r bg-sidebar-primary"
                        />
                      ) : null}
                      <Icon
                        aria-hidden="true"
                        className={cn(
                          "size-[17px]",
                          active ? "text-sidebar-primary" : "text-white/80",
                        )}
                      />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-4">
        <div className="rounded-lg border border-white/[0.09] bg-white/[0.06] px-[13px] py-[11px]">
          <div className="mb-0.5 flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-[7px] shrink-0 rounded-full bg-sidebar-primary ring-[3px] ring-sidebar-primary/20"
            />
            <span className="text-[12.5px] font-semibold whitespace-nowrap">
              Serveur souverain
            </span>
          </div>
          <div className="text-[11.5px] whitespace-nowrap text-white/50">
            Sync auto · dernière 09:42
          </div>
        </div>
      </div>
    </aside>
  );
}
