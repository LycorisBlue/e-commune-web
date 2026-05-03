import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import type { User } from "@/lib/models/user";

import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

interface AppHeaderProps {
  user: User;
}

export function AppHeader({ user }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background px-4 md:px-6">
      <SidebarTrigger className="md:hidden" />
      <Separator orientation="vertical" className="h-6 md:hidden" />
      <div className="flex flex-1 items-center justify-between gap-3">
        <div className="hidden md:block">
          <SidebarTrigger />
        </div>
        <div className="flex-1" />
        <ThemeToggle />
        <UserMenu user={user} />
      </div>
    </header>
  );
}
