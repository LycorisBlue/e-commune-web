"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ROUTES } from "@/lib/routes";
import type { UserRole } from "@/lib/models/user";
import { cn } from "@/lib/utils";

import { getFilteredNavSections } from "./nav-config";

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebar({ userRole }: { userRole?: UserRole }) {
  const pathname = usePathname();
  const sections = getFilteredNavSections(userRole);

  return (
    <aside className="flex h-full w-[248px] shrink-0 flex-col border-r border-border bg-card">
      <Link
        href={ROUTES.dashboard}
        className="flex items-center gap-2 border-b border-border px-4 py-[18px]"
      >
        <span
          aria-hidden="true"
          className="flex size-7 items-center justify-center rounded-md bg-primary text-sm font-bold tracking-tight text-primary-foreground"
        >
          E
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-sm font-bold tracking-tight text-foreground">
            E-Commune
          </span>
          <span className="text-[10px] font-medium text-muted-foreground/80">
            Mairie de Séguéla
          </span>
        </span>
      </Link>

      <nav
        aria-label="Navigation principale"
        className="flex-1 overflow-y-auto py-2"
      >
        {sections.map((section) => (
          <div key={section.label} className="mb-1">
            <div className="px-4 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/70">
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
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "mx-2 flex items-center gap-3 rounded-sm px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary/10 font-semibold text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        className={cn(
                          "size-4",
                          active ? "text-primary" : "text-muted-foreground",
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

      <div className="m-3 rounded-md border border-primary/15 bg-primary/5 p-3 text-[11px] leading-snug text-muted-foreground">
        <div className="mb-1 flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-success"
          />
          <span className="font-semibold text-foreground">API connectée</span>
        </div>
        Sync auto · dernière 09:42
      </div>
    </aside>
  );
}
