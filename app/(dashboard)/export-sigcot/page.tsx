import { FileDown } from "lucide-react";

import { ExportForm } from "@/components/export-sigcot/export-form";
import { Card } from "@/components/ui/card";

export default function ExportSigcotPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Export SIGCOT
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Fichier Excel conforme au système du Trésor public pour rapprochement
          comptable. Seuls les encaissements validés sont inclus.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Card className="p-6">
          <div className="mb-2 text-[15px] font-semibold text-foreground">
            Nouvel export
          </div>
          <p className="mb-6 text-[13px] text-muted-foreground">
            Sélectionnez la période. Le fichier est généré à la volée par
            l&apos;API.
          </p>

          <ExportForm />
        </Card>

        <Card className="p-5">
          <div className="mb-1 text-sm font-semibold text-foreground">
            Historique
          </div>
          <p className="mb-4 text-xs text-muted-foreground">
            L&apos;historique des exports sera disponible prochainement.
          </p>
          <div className="flex flex-col items-center gap-2 py-6 text-center text-xs text-muted-foreground">
            <FileDown
              aria-hidden="true"
              className="size-8 text-muted-foreground/40"
            />
            <p>Aucun export listé pour le moment.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
