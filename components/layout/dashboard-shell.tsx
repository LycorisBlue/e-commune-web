"use client";

import { useState } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { User } from "@/lib/models/user";

interface DashboardShellProps {
  children: React.ReactNode;
  nbAlertes: number;
  user: User;
}

export function DashboardShell({
  children,
  nbAlertes,
  user,
}: DashboardShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex h-svh overflow-hidden bg-background">
      <AppSidebar className="hidden lg:flex" userRole={user.role} />

      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogContent
          className="left-0 top-0 h-dvh w-[min(20rem,calc(100vw-2rem))] max-w-none translate-x-0 translate-y-0 gap-0 overflow-hidden border-y-0 border-l-0 border-r border-sidebar-border bg-sidebar p-0 text-sidebar-foreground shadow-xl sm:rounded-none"
          showCloseButton={false}
        >
          <DialogTitle className="sr-only">Navigation principale</DialogTitle>
          <DialogDescription className="sr-only">
            Menu de navigation du back-office E-Commune
          </DialogDescription>
          <AppSidebar
            className="flex w-full"
            userRole={user.role}
            onNavigate={() => setMenuOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          user={user}
          nbAlertes={nbAlertes}
          onMenuClick={() => setMenuOpen(true)}
        />
        <main className="dashboard-main flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
