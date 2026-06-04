import { CarteClient } from "@/components/carte/carte-client";
import { getAccessToken } from "@/lib/auth/tokens";
import { cached } from "@/lib/cache/server";
import { contribuablesService } from "@/lib/services/contribuables";

const getGeo = cached(
  (token: string) => contribuablesService.getContribuablesGeo(token),
  { key: ["contribuables", "geo"], tags: ["contribuables_geo"], ttl: 120 },
);

export default async function CartePage() {
  const token = await getAccessToken();
  const points = await getGeo(token ?? "").catch(() => []);

  return <CarteClient points={points} />;
}
