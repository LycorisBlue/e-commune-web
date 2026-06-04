import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getAccessToken } from "@/lib/auth/tokens";
import { cached } from "@/lib/cache/server";
import { pilotageService } from "@/lib/services/pilotage";
import { fcfa, formatDateFr } from "@/lib/utils";

const getCalendrier = cached(
  (token: string) => pilotageService.calendrier(token),
  { key: ["pilotage", "calendrier"], tags: ["pilotage"], ttl: 300 },
);

const STATUT_TONE: Record<string, "success" | "warning" | "destructive" | "secondary"> = {
  a_venir: "secondary", en_cours: "success", en_penalite: "destructive", permanent: "secondary",
};
const STATUT_LABEL: Record<string, string> = {
  a_venir: "À venir", en_cours: "En cours", en_penalite: "Pénalité", permanent: "Permanent",
};

export default async function CalendrierPage() {
  const token = await getAccessToken();
  const items = await getCalendrier(token ?? "").catch(() => []);
  const enPenalite = items.filter((i) => i.statut === "en_penalite" && i.nb_contribuables > 0).length;

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Calendrier fiscal communal</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Échéances par taxe et période · {enPenalite} échéance(s) en pénalité
        </p>
      </header>

      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Taxe</TableHead>
              <TableHead>Période</TableHead>
              <TableHead>Échéance</TableHead>
              <TableHead>Date limite</TableHead>
              <TableHead>Montant attendu</TableHead>
              <TableHead>Pénalité</TableHead>
              <TableHead>Statut</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="py-12 text-center text-sm text-muted-foreground">Aucune échéance.</TableCell></TableRow>
            ) : (
              items.map((i, idx) => (
                <TableRow key={`${i.type_taxe_id}-${i.periode}-${idx}`}>
                  <TableCell className="text-[13px] font-medium text-foreground">{i.type_taxe}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{i.periode}</TableCell>
                  <TableCell className="text-xs">{i.echeance ? formatDateFr(i.echeance) : "—"}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{i.date_limite ? formatDateFr(i.date_limite) : "—"}</TableCell>
                  <TableCell className="font-mono text-sm tabular-nums">{fcfa(i.montant_attendu)}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{i.penalite_applicable ? fcfa(i.penalite_applicable) : "—"}</TableCell>
                  <TableCell><Badge variant={STATUT_TONE[i.statut] ?? "secondary"}>{STATUT_LABEL[i.statut] ?? i.statut}</Badge></TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
