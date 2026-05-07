import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import { ROUTES, getHomeRoute } from "@/lib/routes";

export default async function HomePage() {
  const session = await getSession();
  redirect(session ? getHomeRoute(session.user.role) : ROUTES.login);
}
