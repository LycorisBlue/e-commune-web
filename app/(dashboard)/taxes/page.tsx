import { FileText, MoreVertical, Pencil } from "lucide-react";

import { TaxeCreateDialog } from "@/app/(dashboard)/taxes/taxe-create-dialog";
import { TaxeToggleForm } from "@/components/taxes/taxe-toggle-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAccessToken } from "@/lib/auth/tokens";
import { cached } from "@/lib/cache/server";
import { FREQUENCE_LABELS } from "@/lib/models/type-taxe";
import { typesTaxesService } from "@/lib/services/types-taxes";
import { fcfa } from "@/lib/utils";

const getTaxes = cached(
  (token: string) => typesTaxesService.list(true, token),
  { key: ["types-taxes", "all"], tags: ["types_taxes"], ttl: 600 },
);

export default async function TaxesPage() {
  const token = await getAccessToken();
  const taxes = await getTaxes(token ?? "");
  const actifs = taxes.filter((t) => t.actif === 1).length;

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Catalogue des taxes
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {taxes.length} types configurés · {actifs} actifs
          </p>
        </div>
        <TaxeCreateDialog />
      </header>

      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Libellé</TableHead>
              <TableHead>Montant</TableHead>
              <TableHead>Fréquence</TableHead>
              <TableHead>Délai paiement</TableHead>
              <TableHead>État</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {taxes.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  Aucun type de taxe. Créez-en un pour commencer.
                </TableCell>
              </TableRow>
            ) : (
              taxes.map((t) => {
                const isActif = t.actif === 1;
                return (
                  <TableRow
                    key={t.id}
                    className={isActif ? undefined : "opacity-55"}
                  >
                    <TableCell>
                      <span className="inline-flex rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[11px] font-semibold text-foreground">
                        {t.code}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="text-[13px] font-medium text-foreground">
                        {t.libelle}
                      </div>
                      {t.description ? (
                        <div className="text-[11px] text-muted-foreground">
                          {t.description}
                        </div>
                      ) : null}
                    </TableCell>
                    <TableCell className="font-mono text-sm font-bold tabular-nums text-foreground">
                      {fcfa(t.montant)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {FREQUENCE_LABELS[t.frequence]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {t.delai_paiement === 0 || t.delai_paiement == null
                        ? "Immédiat"
                        : `J + ${t.delai_paiement} jours`}
                    </TableCell>
                    <TableCell>
                      <TaxeToggleForm id={t.id} actif={isActif} />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Éditer"
                        >
                          <Pencil className="size-3" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Plus"
                        >
                          <MoreVertical
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>

      <aside
        role="note"
        className="flex gap-3 rounded-md border border-primary/15 bg-primary/5 p-3.5 text-[13px] leading-relaxed text-primary"
      >
        <FileText aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <p>
          <strong>Référence légale.</strong> Les patentes appliquent une
          majoration de 100% en cas de retard conformément à la{" "}
          <strong>Loi n°2003-489 du 26 décembre 2003</strong>, articles 65 et
          suivants. Toute modification du catalogue est tracée dans le journal
          d&apos;audit.
        </p>
      </aside>
    </div>
  );
}
