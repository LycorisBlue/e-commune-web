"use client";

import { Fragment } from "react";
import { ChevronRightIcon } from "lucide-react";
import { usePathname } from "next/navigation";

import { ROUTES } from "@/lib/routes";

import { NAV_SECTIONS } from "./nav-config";

const PAGE_LABELS: Record<string, string> = {
  [ROUTES.account]: "Mon compte",
};

function resolveCrumbs(pathname: string): string[] {
  for (const section of NAV_SECTIONS) {
    for (const item of section.items) {
      if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
        return [section.label, item.label];
      }
    }
  }
  const label = PAGE_LABELS[pathname];
  return label ? [label] : [];
}

export function HeaderBreadcrumb() {
  const pathname = usePathname();
  const crumbs = resolveCrumbs(pathname);

  if (crumbs.length === 0) return <div className="flex-1" />;

  return (
    <nav
      aria-label="Fil d'Ariane"
      className="flex flex-1 items-center gap-2 text-[13px]"
    >
      {crumbs.map((c, i) => {
        const last = i === crumbs.length - 1;
        return (
          <Fragment key={`${i}-${c}`}>
            {i > 0 ? (
              <ChevronRightIcon
                aria-hidden="true"
                className="size-3.5 text-muted-foreground/60"
              />
            ) : null}
            <span
              className={
                last
                  ? "font-semibold text-foreground"
                  : "font-medium text-muted-foreground"
              }
            >
              {c}
            </span>
          </Fragment>
        );
      })}
    </nav>
  );
}
