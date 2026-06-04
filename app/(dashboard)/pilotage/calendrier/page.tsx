import { CalendrierBoard } from "@/components/pilotage/calendrier-board";
import { getAccessToken } from "@/lib/auth/tokens";
import { cached } from "@/lib/cache/server";
import { pilotageService } from "@/lib/services/pilotage";

const getCalendrier = cached(
  (token: string) => pilotageService.calendrier(token),
  { key: ["pilotage", "calendrier"], tags: ["pilotage"], ttl: 300 },
);

export default async function CalendrierPage() {
  const token = await getAccessToken();
  const items = await getCalendrier(token ?? "").catch(() => []);
  const enPenalite = items.filter((i) => i.statut === "en_penalite" && i.nb_contribuables > 0).length;
  const annee =
    items.find((i) => i.echeance)?.echeance?.slice(0, 4) ??
    String(new Date().getFullYear());

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Calendrier fiscal communal
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Échéances {annee} positionnées par date · {enPenalite} échéance(s) en pénalité
        </p>
      </header>

      <CalendrierBoard items={items} annee={Number(annee)} />
    </div>
  );
}
