import { ArrowRight, TriangleAlert } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getAccessToken } from "@/lib/auth/tokens";
import { cached } from "@/lib/cache/server";
import { ROUTES } from "@/lib/routes";
import { pilotageService } from "@/lib/services/pilotage";

const getAnomalies = cached(
  (token: string) => pilotageService.anomalies(token),
  { key: ["pilotage", "anomalies"], tags: ["pilotage"], ttl: 60 },
);

const TONE: Record<string, "destructive" | "warning" | "secondary"> = {
  eleve: "destructive", moyen: "warning", faible: "secondary",
};

export default async function AnomaliesPage() {
  const token = await getAccessToken();
  const res = await getAnomalies(token ?? "").catch(() => ({ nb_anomalies: 0, anomalies: [] as { type: string; severite: string; message: string }[], horodatage: "" }));

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Détection des anomalies</h1>
          <p className="mt-1 text-sm text-muted-foreground">{res.nb_anomalies} anomalie(s) de recouvrement détectée(s)</p>
        </div>
        <Link href={ROUTES.alertes} className="inline-flex items-center gap-1 text-xs text-primary">
          Alertes opérationnelles <ArrowRight className="size-3" aria-hidden="true" />
        </Link>
      </header>

      {res.anomalies.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-sm text-muted-foreground">Aucune anomalie détectée. 🎉</CardContent></Card>
      ) : (
        <div className="flex flex-col gap-3">
          {res.anomalies.map((a, i) => (
            <Card key={i}>
              <CardContent className="flex items-start gap-3 py-4">
                <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive">
                  <TriangleAlert className="size-4" aria-hidden="true" />
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={TONE[a.severite] ?? "secondary"}>{a.severite}</Badge>
                    <span className="text-[11px] font-mono text-muted-foreground">{a.type}</span>
                  </div>
                  <p className="mt-1 text-[13px] text-foreground">{a.message}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
