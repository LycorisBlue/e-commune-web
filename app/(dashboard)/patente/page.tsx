import { format } from "date-fns";
import { fr } from "date-fns/locale";

import { patenteService } from "@/lib/services/patente";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/routes";
import { GenerateRolesButton } from "@/components/patente/generate-button";
import { AlertTriangleIcon } from "lucide-react";

const STATUT_BADGE: Record<string, { variant: "success" | "warning" | "destructive"; label: string }> = {
  paye: { variant: "success", label: "Payé" },
  en_attente: { variant: "warning", label: "En attente" },
  annule: { variant: "destructive", label: "Annulé" },
};

export default async function PatentePage() {
  const session = await getSession();
  if (session?.user.role !== "regisseur") {
    redirect(ROUTES.dashboard);
  }

  const roles = await patenteService.getRolesList();

  const currencyFormatter = new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
    maximumFractionDigits: 0,
  });

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Rôles de Patente</h1>
          <p className="text-sm text-muted-foreground">
            Émission et suivi des avis de paiement de la patente communale.
          </p>
        </div>

        <GenerateRolesButton />
      </div>

      {roles.length === 0 ? (
        <div className="rounded-lg border border-border p-8 text-center text-muted-foreground">
          Aucun rôle de patente trouvé.
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>N° Rôle</TableHead>
                <TableHead>Contribuable</TableHead>
                <TableHead className="hidden md:table-cell">Échéance</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right hidden sm:table-cell">Principal</TableHead>
                <TableHead className="text-right hidden sm:table-cell">Pénalité</TableHead>
                <TableHead className="text-right">Total dû</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roles.map((role) => {
                const badge = STATUT_BADGE[role.statut] ?? { variant: "secondary" as const, label: role.statut };
                return (
                  <TableRow key={role.id}>
                    <TableCell className="font-mono text-sm">#{role.id}</TableCell>
                    <TableCell>
                      <span className="font-medium">{role.contribuableNom ?? role.contribuableId}</span>
                      {role.contribuableNom && (
                        <div className="text-xs text-muted-foreground">{role.contribuableId}</div>
                      )}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {format(new Date(role.dateEcheance), "dd MMM yyyy", { locale: fr })}
                    </TableCell>
                    <TableCell>
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums hidden sm:table-cell">
                      {currencyFormatter.format(role.montantPrincipal)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums hidden sm:table-cell">
                      {role.penalite > 0 ? (
                        <span className="text-destructive">{currencyFormatter.format(role.penalite)}</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {currencyFormatter.format(role.montantTotal)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <div className="bg-warning/5 border border-border rounded-lg px-4 py-3 text-sm text-warning-foreground flex items-start gap-2.5">
            <AlertTriangleIcon className="size-4 mt-px shrink-0" />
            <span>Conformément à la loi ivoirienne 2003-489, une pénalité de 100% est appliquée sur les rôles en souffrance.</span>
          </div>
        </>
      )}
    </main>
  );
}
