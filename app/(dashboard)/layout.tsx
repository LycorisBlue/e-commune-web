import { redirect } from "next/navigation";

import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { getAccessToken } from "@/lib/auth/tokens";
import { getSession } from "@/lib/auth/session";
import { ROUTES } from "@/lib/routes";
import { alertesService } from "@/lib/services/alertes";

async function getNbAlertes(token: string): Promise<number> {
  try {
    const { nb_alertes } = await alertesService.getAlertes(token);
    return nb_alertes;
  } catch {
    return 0;
  }
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, token] = await Promise.all([getSession(), getAccessToken()]);
  if (!session) {
    redirect(ROUTES.login);
  }

  const nbAlertes = await getNbAlertes(token ?? "");

  return (
    <div className="flex h-svh overflow-hidden bg-background">
      <AppSidebar userRole={session.user.role} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader user={session.user} nbAlertes={nbAlertes} />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
