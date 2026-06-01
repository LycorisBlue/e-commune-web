import { redirect } from "next/navigation";

import { AccountClient } from "./account-client";
import { getSession } from "@/lib/auth/session";
import { ROUTES } from "@/lib/routes";

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect(ROUTES.login);
  return <AccountClient user={session.user} />;
}
