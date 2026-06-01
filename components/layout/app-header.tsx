import Link from "next/link";
import { BellIcon } from "lucide-react";

import type { User } from "@/lib/models/user";
import { ROUTES } from "@/lib/routes";

import { HeaderBreadcrumb } from "./header-breadcrumb";
import { SearchPalette } from "./search-palette";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

interface AppHeaderProps {
  user: User;
  nbAlertes?: number;
}

export function AppHeader({ user, nbAlertes = 0 }: AppHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-border bg-card px-6">
      <HeaderBreadcrumb />

      <div className="ml-auto flex items-center gap-3 text-sm text-muted-foreground">
        <SearchPalette />

        <ThemeToggle />

        <Link
          href={ROUTES.alertes}
          aria-label={
            nbAlertes > 0
              ? `${nbAlertes} alerte${nbAlertes > 1 ? "s" : ""}`
              : "Alertes"
          }
          className="relative inline-flex size-9 items-center justify-center rounded-sm text-foreground hover:bg-muted"
        >
          <BellIcon aria-hidden="true" className="size-4" />
          {nbAlertes > 0 ? (
            <span
              aria-hidden="true"
              className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground"
            >
              {nbAlertes > 9 ? "9+" : nbAlertes}
            </span>
          ) : (
            <span
              aria-hidden="true"
              className="absolute right-2 top-2 size-1.5 rounded-full bg-destructive"
            />
          )}
        </Link>

        <div className="h-6 w-px bg-border" aria-hidden="true" />

        <UserMenu user={user} />
      </div>
    </header>
  );
}
