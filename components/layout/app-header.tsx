import { BellIcon, SearchIcon } from "lucide-react";

import type { User } from "@/lib/models/user";

import { HeaderBreadcrumb } from "./header-breadcrumb";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

interface AppHeaderProps {
  user: User;
}

export function AppHeader({ user }: AppHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-border bg-card px-6">
      <HeaderBreadcrumb />

      <div className="ml-auto flex items-center gap-3 text-sm text-muted-foreground">
        <div className="hidden h-9 items-center gap-2 rounded-sm border border-border bg-background px-3 text-[13px] lg:flex lg:w-[280px]">
          <SearchIcon aria-hidden="true" className="size-[15px]" />
          <span className="truncate">Rechercher contribuable, IUC…</span>
          <kbd className="ml-auto rounded-[3px] border border-border bg-card px-1.5 py-px font-mono text-[11px] text-muted-foreground">
            ⌘K
          </kbd>
        </div>

        <ThemeToggle />

        <button
          type="button"
          aria-label="Notifications"
          className="relative inline-flex size-9 items-center justify-center rounded-sm text-foreground hover:bg-muted"
        >
          <BellIcon aria-hidden="true" className="size-4" />
          <span
            aria-hidden="true"
            className="absolute right-2 top-2 size-1.5 rounded-full bg-destructive"
          />
        </button>

        <div className="h-6 w-px bg-border" aria-hidden="true" />

        <UserMenu user={user} />
      </div>
    </header>
  );
}
