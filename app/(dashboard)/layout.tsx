import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/layout/dashboard-shell";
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
    <DashboardShell user={session.user} nbAlertes={nbAlertes}>
      {children}
    </DashboardShell>
  );
}
