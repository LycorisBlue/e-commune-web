import "server-only";

import { redirect } from "next/navigation";

import { ROUTES } from "@/lib/routes";
import type { UserRole } from "@/lib/models/user";

import { getSession, type Session } from "./session";

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect(ROUTES.login);
  return session;
}

export async function requireRole(
  allowed: UserRole[],
): Promise<Session> {
  const session = await requireSession();
  if (!session.user.role || !allowed.includes(session.user.role)) {
    redirect(ROUTES.dashboard);
  }
  return session;
}
