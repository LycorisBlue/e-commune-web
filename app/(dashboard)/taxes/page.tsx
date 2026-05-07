import { redirect } from "next/navigation";
import { TagIcon } from "lucide-react";

import { getSession } from "@/lib/auth/session";
import { typesTaxesService } from "@/lib/services/types-taxes";
import { ROUTES } from "@/lib/routes";
import { FREQUENCE_LABELS } from "@/lib/models/type-taxe";
import { TaxeCreateDialog } from "./taxe-create-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

const currencyFmt = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "XOF",
  maximumFractionDigits: 0,
});

export default async function TaxesPage() {
  const session = await getSession();
  const role = session?.user.role;
  if (!session || !role || !(["regisseur", "dgs"] as string[]).includes(role)) {
    redirect(ROUTES.dashboard);
  }

  const taxes = await typesTaxesService.list(true);

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Types de taxes</h1>
          <p className="text-sm text-muted-foreground">
            Catalogue des taxes configurables. {taxes.length} type{taxes.length > 1 ? "s" : ""} au total.
          </p>
        </div>
        <TaxeCreateDialog />
      </div>

      {taxes.length === 0 ? (
        <EmptyState
          icon={TagIcon}
          title="Aucun type de taxe configuré"
          description="Créez votre premier type de taxe pour commencer les collectes."
          action={<TaxeCreateDialog />}
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Libellé</TableHead>
              <TableHead>Montant</TableHead>
              <TableHead>Fréquence</TableHead>
              <TableHead className="hidden sm:table-cell">Délai</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="hidden md:table-cell">Description</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {taxes.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-mono text-sm">{t.code}</TableCell>
                <TableCell className="font-medium">{t.libelle}</TableCell>
                <TableCell className="tabular-nums">{currencyFmt.format(t.montant)}</TableCell>
                <TableCell>
                  <Badge variant="secondary">
                    {FREQUENCE_LABELS[t.frequence]}
                  </Badge>
                </TableCell>
                <TableCell className="hidden sm:table-cell text-muted-foreground text-sm">
                  {t.delai_paiement != null ? `${t.delai_paiement} j` : "—"}
                </TableCell>
                <TableCell>
                  <Badge variant={t.actif ? "default" : "destructive"}>
                    {t.actif ? "Actif" : "Inactif"}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground max-w-[240px] truncate hidden md:table-cell">
                  {t.description ?? "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </main>
  );
}
