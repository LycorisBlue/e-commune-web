import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import { ROUTES } from "@/lib/routes";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (session) {
    redirect(ROUTES.dashboard);
  }

  return (
    <div className="flex min-h-svh flex-col bg-muted/30">
      <main className="flex flex-1 items-center justify-center px-6 py-12">
        {children}
      </main>
      <footer className="border-t border-border/60 px-6 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} E-Commune — Mairie de Séguéla
      </footer>
    </div>
  );
}
