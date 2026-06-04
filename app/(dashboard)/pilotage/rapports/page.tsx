import { FileSpreadsheet, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAccessToken } from "@/lib/auth/tokens";
import { cached } from "@/lib/cache/server";
import { STATUT_LABELS } from "@/lib/models/pilotage";
import { pilotageService } from "@/lib/services/pilotage";
import { fcfa } from "@/lib/utils";

const getSynthese = cached(
  (token: string) => pilotageService.synthese(token),
  { key: ["pilotage", "synthese-rapport"], tags: ["pilotage"], ttl: 120 },
);

export default async function RapportsPage() {
  const token = await getAccessToken();
  const s = await getSynthese(token ?? "").catch(() => null);

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Rapport de pilotage</h1>
        <p className="mt-1 text-sm text-muted-foreground">Document de synthèse partageable pour le maire — Excel ou PDF</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">
            Aperçu {s ? `· exercice ${s.periode.annee}` : ""}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {s ? (
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div><dt className="text-[11px] text-muted-foreground">Potentiel</dt><dd className="text-sm font-semibold">{fcfa(s.potentiel_annuel)}</dd></div>
              <div><dt className="text-[11px] text-muted-foreground">Réalisé</dt><dd className="text-sm font-semibold">{fcfa(s.realise)}</dd></div>
              <div><dt className="text-[11px] text-muted-foreground">Projection</dt><dd className="text-sm font-semibold">{fcfa(s.projection_fin_exercice)}</dd></div>
              <div><dt className="text-[11px] text-muted-foreground">Statut</dt><dd className="text-sm font-semibold">{STATUT_LABELS[s.statut] ?? s.statut}</dd></div>
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">Aperçu indisponible.</p>
          )}

          <div className="flex flex-wrap gap-3">
            <Button asChild className="gap-1.5">
              <a href="/api/pilotage/rapport?format=xlsx"><FileSpreadsheet className="size-4" aria-hidden="true" /> Télécharger Excel</a>
            </Button>
            <Button asChild variant="outline" className="gap-1.5">
              <a href="/api/pilotage/rapport?format=pdf"><FileText className="size-4" aria-hidden="true" /> Télécharger PDF</a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
