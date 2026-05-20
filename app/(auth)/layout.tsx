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

  return <div className="min-h-svh bg-background">{children}</div>;
}
