import Link from "next/link";
import { BellIcon, MenuIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { User } from "@/lib/models/user";
import { ROUTES } from "@/lib/routes";

import { HeaderBreadcrumb } from "./header-breadcrumb";
import { SearchPalette } from "./search-palette";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

interface AppHeaderProps {
  user: User;
  nbAlertes?: number;
  onMenuClick?: () => void;
}

export function AppHeader({ user, nbAlertes = 0, onMenuClick }: AppHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-card px-3 sm:gap-3 sm:px-4 lg:gap-4 lg:px-6">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="lg:hidden"
        aria-label="Ouvrir la navigation"
        onClick={onMenuClick}
      >
        <MenuIcon data-icon="inline-start" />
      </Button>

      <div className="min-w-0 flex-1">
        <HeaderBreadcrumb />
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground sm:gap-2 lg:gap-3">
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

        <div className="hidden h-6 w-px bg-border sm:block" aria-hidden="true" />

        <UserMenu user={user} />
      </div>
    </header>
  );
}
