import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Coins,
  MapPin,
  Receipt,
  User,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAccessToken } from "@/lib/auth/tokens";
import { contribuablesService } from "@/lib/services/contribuables";
import { encaissementsService } from "@/lib/services/encaissements";
import { pilotageService } from "@/lib/services/pilotage";
import { PROVIDER_LABELS } from "@/lib/models/encaissement";
import { ROUTES } from "@/lib/routes";
import { fcfa, formatDateTimeFr, formatDateFr } from "@/lib/utils";

interface PageProps {
  params: Promise<{ id: string }>;
}

function StatusBadge({ status }: { status: "valide" | "provisoire" | "rejete" }) {
  if (status === "valide")
    return (
      <Badge variant="success" className="gap-1">
        <CheckCircle2 className="size-3" />
        Validé
      </Badge>
    );
  if (status === "rejete")
    return (
      <Badge variant="destructive" className="gap-1">
        <XCircle className="size-3" />
        Rejeté
      </Badge>
    );
  return (
    <Badge variant="warning" className="gap-1">
      <AlertTriangle className="size-3" />
      Provisoire
    </Badge>
  );
}

export default async function ContribuableDetailPage({ params }: PageProps) {
  const { id } = await params;
  const token = await getAccessToken();

  let contribuable;
  try {
    contribuable = await contribuablesService.getById(id);
  } catch {
    notFound();
  }

  const { data: encaissements, total } = await encaissementsService.getEncaissements(
    { contribuableId: id, limit: 100 },
    token ?? "",
  );

  const registre = await pilotageService.registre(id, token ?? "").catch(() => null);

  const totalEncaisse = encaissements
    .filter((e) => e.statut === "valide")
    .reduce((sum, e) => sum + e.montant, 0);
  const nbValides = encaissements.filter((e) => e.statut === "valide").length;
  const nbProvisoires = encaissements.filter((e) => e.statut === "provisoire").length;
  const nbRejetes = encaissements.filter((e) => e.statut === "rejete").length;
  const dernierEnc = encaissements[0];

  const agentNom = contribuable.agent_nom
    ? `${contribuable.agent_prenom ?? ""} ${contribuable.agent_nom}`.trim()
    : "—";

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* ── En-tête ── */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon-sm">
            <Link href={ROUTES.contribuables} aria-label="Retour">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {contribuable.nom}
            </h1>
            <p className="mt-0.5 font-mono text-sm text-muted-foreground">
              {contribuable.iuc}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link href={`${ROUTES.encaissements}?q=${encodeURIComponent(contribuable.nom)}`}>
              <Receipt className="size-3.5" aria-hidden="true" />
              Voir dans les encaissements
            </Link>
          </Button>
        </div>
      </header>

      {/* ── Profil + stats ── */}
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        {/* Fiche contribuable */}
        <Card className="gap-4 py-5">
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="inline-flex size-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                {contribuable.nom[0]?.toUpperCase() ?? "?"}
              </span>
              <div>
                <div className="font-semibold text-foreground">
                  {contribuable.nom}
                </div>
                <div className="font-mono text-xs text-muted-foreground">
                  {contribuable.iuc}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            {[
              {
                icon: User,
                label: "NIF/CNI",
                value: contribuable.nif_cni ?? "—",
              },
              {
                icon: Receipt,
                label: "Activité",
                value: contribuable.type_activite,
              },
              {
                icon: MapPin,
                label: "Zone",
                value: contribuable.zone ?? "—",
              },
              {
                icon: User,
                label: "Agent recenseur",
                value: agentNom,
              },
              {
                icon: Receipt,
                label: "Recensé le",
                value: formatDateFr(contribuable.created_at),
              },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-2.5">
                <Icon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/70" />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] text-muted-foreground">{label}</div>
                  <div className="text-[13px] font-medium text-foreground">
                    {value}
                  </div>
                </div>
              </div>
            ))}

            {contribuable.types_taxes && contribuable.types_taxes.length > 0 ? (
              <div>
                <div className="mb-1.5 text-[11px] text-muted-foreground">
                  Types de taxes
                </div>
                <div className="flex flex-wrap gap-1">
                  {contribuable.types_taxes.map((t) => (
                    <Badge key={t.id} variant="secondary" className="text-[11px]">
                      {t.libelle}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* KPI encaissements */}
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card className="gap-3 py-4">
              <CardContent className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-muted-foreground">
                  Total encaissé
                </span>
                <Coins className="size-4 text-primary" aria-hidden="true" />
              </CardContent>
              <CardContent>
                <div className="text-xl font-bold text-foreground">
                  {fcfa(totalEncaisse)}
                </div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">
                  validés seulement
                </div>
              </CardContent>
            </Card>

            <Card className="gap-3 border-l-[3px] border-l-success py-4">
              <CardContent className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-muted-foreground">
                  Validés
                </span>
                <CheckCircle2 className="size-4 text-success" />
              </CardContent>
              <CardContent>
                <div className="text-xl font-bold text-success">
                  {nbValides}
                </div>
              </CardContent>
            </Card>

            <Card className="gap-3 border-l-[3px] border-l-warning py-4">
              <CardContent className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-muted-foreground">
                  En attente
                </span>
                <AlertTriangle className="size-4 text-warning-foreground" />
              </CardContent>
              <CardContent>
                <div className="text-xl font-bold text-warning-foreground">
                  {nbProvisoires}
                </div>
              </CardContent>
            </Card>

            <Card className="gap-3 border-l-[3px] border-l-destructive py-4">
              <CardContent className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-muted-foreground">
                  Rejetés
                </span>
                <XCircle className="size-4 text-destructive" />
              </CardContent>
              <CardContent>
                <div className="text-xl font-bold text-destructive">
                  {nbRejetes}
                </div>
              </CardContent>
            </Card>
          </div>

          {dernierEnc ? (
            <Card className="gap-0 py-4">
              <CardContent className="flex items-center gap-4 text-sm">
                <div>
                  <div className="text-[11px] text-muted-foreground">
                    Dernier encaissement
                  </div>
                  <div className="font-semibold text-foreground">
                    {fcfa(dernierEnc.montant)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">Date</div>
                  <div className="text-foreground">
                    {formatDateTimeFr(dernierEnc.date)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">
                    Référence
                  </div>
                  <div className="font-mono text-xs text-muted-foreground">
                    {dernierEnc.reference ?? dernierEnc.id.slice(0, 8)}
                  </div>
                </div>
                <div className="ml-auto">
                  <StatusBadge status={dernierEnc.statut} />
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>

      {/* ── Registre fiscal ── */}
      {registre ? (
        <section aria-labelledby="reg-title">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="reg-title" className="text-sm font-semibold text-foreground">
              Registre fiscal
              <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">
                Exercice {registre.periode.annee}
              </span>
            </h2>
          </div>
          <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
            <Card className="gap-3 py-4">
              <CardContent className="flex flex-col gap-3">
                <div>
                  <div className="text-[11px] text-muted-foreground">Potentiel annuel</div>
                  <div className="text-lg font-bold text-foreground">{fcfa(registre.potentiel_annuel)}</div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">Réalisé (exercice)</div>
                  <div className="text-lg font-bold text-foreground">{fcfa(registre.realise_exercice)}</div>
                </div>
                <div className="rounded-md border border-destructive/15 bg-destructive/5 p-2.5">
                  <div className="text-[11px] text-destructive/80">Dette estimée</div>
                  <div className="text-lg font-bold text-destructive">{fcfa(registre.dette_estimee)}</div>
                </div>
              </CardContent>
            </Card>
            <Card className="gap-0 py-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Taxe</TableHead>
                    <TableHead>Fréquence</TableHead>
                    <TableHead>Potentiel</TableHead>
                    <TableHead>Encaissé</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Prochaine échéance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {registre.taxes_dues.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">
                        Aucune taxe assignée.
                      </TableCell>
                    </TableRow>
                  ) : (
                    registre.taxes_dues.map((t) => (
                      <TableRow key={t.type_taxe_id}>
                        <TableCell className="text-[13px] font-medium text-foreground">{t.libelle}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{t.frequence}</TableCell>
                        <TableCell className="font-mono text-sm tabular-nums">{fcfa(t.potentiel)}</TableCell>
                        <TableCell className="font-mono text-sm tabular-nums">{fcfa(t.encaisse)}</TableCell>
                        <TableCell>
                          <Badge variant={t.statut === "a_jour" ? "success" : t.statut === "partiel" ? "warning" : "destructive"}>
                            {t.statut === "a_jour" ? "À jour" : t.statut === "partiel" ? "Partiel" : "En retard"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {t.prochaine_echeance ? formatDateFr(t.prochaine_echeance) : "—"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>
          </div>
        </section>
      ) : null}

      {/* ── Historique des encaissements ── */}
      <section aria-labelledby="enc-title">
        <div className="mb-3 flex items-center justify-between">
          <h2
            id="enc-title"
            className="text-sm font-semibold text-foreground"
          >
            Historique des encaissements
            <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">
              {total} au total
            </span>
          </h2>
        </div>

        <Card className="gap-0 py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Référence</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Taxe</TableHead>
                <TableHead>Montant</TableHead>
                <TableHead>Mode</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {encaissements.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-12 text-center text-sm text-muted-foreground"
                  >
                    Aucun encaissement enregistré pour ce contribuable.
                  </TableCell>
                </TableRow>
              ) : (
                encaissements.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="font-mono text-[11px] text-muted-foreground">
                      {e.reference ?? e.id.slice(0, 8)}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDateTimeFr(e.date)}
                    </TableCell>
                    <TableCell className="text-xs">
                      {e.typeTaxeLibelle ?? "—"}
                    </TableCell>
                    <TableCell className="text-[13px] font-semibold tabular-nums text-foreground">
                      {fcfa(e.montant)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {PROVIDER_LABELS[e.provider ?? "cash"] ?? e.provider}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {e.agentName}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={e.statut} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </section>
    </div>
  );
}
