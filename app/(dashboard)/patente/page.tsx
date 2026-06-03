import { AlertTriangle, CheckCircle2, Download } from "lucide-react";

import { GenerateButton } from "@/components/patente/generate-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import type { RolePatente } from "@/lib/models/role-patente";
import { patenteService } from "@/lib/services/patente";
import { fcfa, formatDateFr } from "@/lib/utils";

const getRoles = cached(
  (token: string) => patenteService.getRolesList(token),
  { key: ["patente", "roles"], tags: ["patente_roles"], ttl: 120 },
);

function StatusBadge({ status }: { status: RolePatente["statut"] }) {
  if (status === "paye")
    return (
      <Badge variant="success" className="gap-1">
        <CheckCircle2 className="size-3" aria-hidden="true" />
        Payé
      </Badge>
    );
  if (status === "en_retard")
    return (
      <Badge variant="destructive" className="gap-1">
        <AlertTriangle className="size-3" aria-hidden="true" />
        Retard +100%
      </Badge>
    );
  return (
    <Badge variant="warning" className="gap-1">
      <AlertTriangle className="size-3" aria-hidden="true" />
      En attente
    </Badge>
  );
}

export default async function PatentePage() {
  const token = await getAccessToken();
  const roles = await getRoles(token ?? "");

  const stats = {
    total: roles.length,
    totalMontant: roles.reduce((a, r) => a + r.montantTotal, 0),
    paye: roles.filter((r) => r.statut === "paye").length,
    payeMontant: roles
      .filter((r) => r.statut === "paye")
      .reduce((a, r) => a + r.montantTotal, 0),
    attente: roles.filter((r) => r.statut === "en_attente").length,
    retard: roles.filter((r) => r.statut === "en_retard").length,
    penalites: roles.reduce((a, r) => a + r.penalite, 0),
  };

  const tauxPct = stats.total
    ? Math.round((stats.paye / stats.total) * 100)
    : 0;

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Rôles de patente
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Génération mensuelle · majoration 100% en cas de retard (Loi
            2003-489)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Download aria-hidden="true" className="size-3.5" />
            Exporter
          </Button>
          <GenerateButton />
        </div>
      </header>

      <section
        aria-label="Récapitulatif"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <Card className="gap-0 py-5">
          <CardContent>
            <div className="mb-1.5 text-xs text-muted-foreground">
              Rôles total
            </div>
            <div className="text-[28px] font-bold tracking-tight text-foreground">
              {stats.total}
            </div>
            <div className="mt-1.5 font-mono text-xs text-muted-foreground">
              Total émis : {fcfa(stats.totalMontant)}
            </div>
          </CardContent>
        </Card>
        <Card className="gap-0 border-l-[3px] border-l-success py-5">
          <CardContent>
            <div className="mb-1.5 text-xs text-muted-foreground">Payés</div>
            <div className="text-[28px] font-bold tracking-tight text-success">
              {stats.paye}
            </div>
            <div className="mt-1.5 font-mono text-xs text-muted-foreground">
              {tauxPct}% · {fcfa(stats.payeMontant)}
            </div>
          </CardContent>
        </Card>
        <Card className="gap-0 border-l-[3px] border-l-warning py-5">
          <CardContent>
            <div className="mb-1.5 text-xs text-muted-foreground">
              En attente
            </div>
            <div className="text-[28px] font-bold tracking-tight text-warning-foreground">
              {stats.attente}
            </div>
          </CardContent>
        </Card>
        <Card className="gap-0 border-l-[3px] border-l-destructive py-5">
          <CardContent>
            <div className="mb-1.5 text-xs text-muted-foreground">
              En retard (+ majoration)
            </div>
            <div className="text-[28px] font-bold tracking-tight text-destructive">
              {stats.retard}
            </div>
            <div className="mt-1.5 font-mono text-xs text-muted-foreground">
              Pénalités : {fcfa(stats.penalites)}
            </div>
          </CardContent>
        </Card>
      </section>

      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Référence</TableHead>
              <TableHead>Contribuable</TableHead>
              <TableHead>Montant patente</TableHead>
              <TableHead>Pénalité</TableHead>
              <TableHead>Total dû</TableHead>
              <TableHead>Échéance</TableHead>
              <TableHead>Statut</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roles.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  Aucun rôle généré. Cliquez sur Générer les rôles.
                </TableCell>
              </TableRow>
            ) : (
              roles.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono text-[11px] text-muted-foreground">
                    {r.id.slice(0, 12)}
                  </TableCell>
                  <TableCell>
                    <div className="text-[13px] font-medium text-foreground">
                      {r.contribuableNom ?? "—"}
                    </div>
                    <div className="font-mono text-[11px] text-muted-foreground/80">
                      {r.contribuableId.slice(0, 8)}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-[13px]">
                    {fcfa(r.montantPrincipal)}
                  </TableCell>
                  <TableCell
                    className={`font-mono text-[13px] ${
                      r.penalite > 0
                        ? "font-semibold text-destructive"
                        : "text-muted-foreground/70"
                    }`}
                  >
                    {r.penalite > 0 ? `+ ${fcfa(r.penalite)}` : "—"}
                  </TableCell>
                  <TableCell className="font-mono text-[13px] font-bold text-foreground">
                    {fcfa(r.montantTotal)}
                  </TableCell>
                  <TableCell
                    className={`text-xs ${
                      r.statut === "en_retard"
                        ? "text-destructive"
                        : "text-muted-foreground"
                    }`}
                  >
                    {formatDateFr(r.dateEcheance)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={r.statut} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
