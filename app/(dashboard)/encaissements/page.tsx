import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { redirect } from "next/navigation";
import { FileDownIcon, FilterIcon, XIcon } from "lucide-react";

import { encaissementsService } from "@/lib/services/encaissements";
import { STATUT_LABELS, STATUT_VARIANTS, PROVIDER_LABELS } from "@/lib/models/encaissement";
import { getSession } from "@/lib/auth/session";
import { ROUTES } from "@/lib/routes";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EncaissementActions } from "@/components/encaissements/encaissement-actions";

const currencyFmt = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "XOF",
  maximumFractionDigits: 0,
});

export default async function EncaissementsPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await getSession();
  if (!session || session.user.role !== "regisseur") {
    redirect(ROUTES.dashboard);
  }

  const searchParams = await props.searchParams;
  const dateFilter     = typeof searchParams.date     === "string" ? searchParams.date     : undefined;
  const agentFilter    = typeof searchParams.agent_id === "string" ? searchParams.agent_id : undefined;
  const statutFilter   = typeof searchParams.statut   === "string" ? searchParams.statut   : undefined;
  const providerFilter = typeof searchParams.provider === "string" ? searchParams.provider : undefined;

  const [{ data: encaissementsRaw, total: totalRaw }, rapprochement] = await Promise.all([
    encaissementsService.getEncaissements({
      date: dateFilter,
      agentId: agentFilter,
      statut: statutFilter,
    }),
    encaissementsService.getRapprochement(dateFilter),
  ]);

  const encaissements = providerFilter
    ? encaissementsRaw.filter((e) => e.provider === providerFilter)
    : encaissementsRaw;
  const total = providerFilter ? encaissements.length : totalRaw;

  const agents = Array.from(
    new Map(encaissements.map((e) => [e.agentId, e.agentName])).entries()
  ).map(([id, name]) => ({ id, name }));

  const totalsByAgent = encaissements.reduce((acc, curr) => {
    if (curr.statut === "valide") {
      acc[curr.agentName] = (acc[curr.agentName] || 0) + curr.montant;
    }
    return acc;
  }, {} as Record<string, number>);

  const provisoireCount = encaissements.filter((e) => e.statut === "provisoire").length;

  const STATUT_TABS = [
    { value: undefined,    label: "Tous", count: total },
    { value: "provisoire", label: "En attente", count: provisoireCount },
    { value: "valide",     label: "Validés", count: undefined },
    { value: "rejete",     label: "Rejetés", count: undefined },
  ];

  function tabHref(statut: string | undefined) {
    const params = new URLSearchParams();
    if (dateFilter)     params.set("date",     dateFilter);
    if (agentFilter)    params.set("agent_id", agentFilter);
    if (providerFilter) params.set("provider", providerFilter);
    if (statut)         params.set("statut",   statut);
    const qs = params.toString();
    return `${ROUTES.encaissements}${qs ? `?${qs}` : ""}`;
  }

  const hasFilters = Boolean(dateFilter || agentFilter || providerFilter);

  const providerBadgeClass = (p: string | undefined) => {
    switch (p) {
      case "wave":         return "bg-blue-100 text-blue-700";
      case "orange_money": return "bg-orange-100 text-orange-700";
      default:             return "";
    }
  };

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Encaissements</h1>
          <p className="text-sm text-muted-foreground">
            {total} encaissement{total > 1 ? "s" : ""}
            {provisoireCount > 0 && (
              <> — <a href={tabHref("provisoire")} className="text-warning-foreground font-medium hover:underline">{provisoireCount} en attente de validation</a></>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <form className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              name="date"
              defaultValue={dateFilter ?? ""}
              className="flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
            <select
              name="agent_id"
              defaultValue={agentFilter ?? ""}
              className="flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="">Tous les agents</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
            <select
              name="provider"
              defaultValue={providerFilter ?? ""}
              className="flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="">Tous les modes</option>
              <option value="cash">Espèces</option>
              <option value="wave">Wave</option>
              <option value="orange_money">Orange Money</option>
            </select>
            {statutFilter && <input type="hidden" name="statut" value={statutFilter} />}
            <Button type="submit" size="sm" className="gap-1.5">
              <FilterIcon className="size-3.5" />
              Filtrer
            </Button>
            {hasFilters && (
              <a href={ROUTES.encaissements}>
                <Button type="button" variant="outline" size="sm" className="gap-1.5">
                  <XIcon className="size-3.5" />
                  Réinitialiser
                </Button>
              </a>
            )}
          </form>
          <a href={ROUTES.exportSigcot} download>
            <Button variant="secondary" size="sm" className="gap-1.5">
              <FileDownIcon className="size-3.5" />
              Exporter SIGCOT
            </Button>
          </a>
        </div>
      </div>

      {/* Rapprochement */}
      {rapprochement.agents.length > 0 && (
        <Card className="border-l-4 border-l-primary">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Rapprochement du {new Date(rapprochement.date + "T00:00:00").toLocaleDateString("fr-FR")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {rapprochement.agents.map((a) => (
                <div key={a.agent_id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-xs font-medium">{a.agent}</p>
                    <p className="text-[10px] text-muted-foreground">{a.nb_transactions} transaction{a.nb_transactions > 1 ? "s" : ""}</p>
                  </div>
                  <span className="text-sm font-bold tabular-nums">{currencyFmt.format(a.total_encaisse)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20 md:col-span-2 lg:col-span-1">
                <div>
                  <p className="text-xs font-medium">Total général</p>
                  <p className="text-[10px] text-muted-foreground">{rapprochement.total_transactions} transactions</p>
                </div>
                <span className="text-lg font-bold tabular-nums text-primary">{currencyFmt.format(rapprochement.total_general)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Onglets statut */}
      <div className="flex gap-1 border-b border-border">
        {STATUT_TABS.map((tab) => {
          const isActive = tab.value === statutFilter || (!statutFilter && tab.value === undefined);
          return (
            <a
              key={tab.value ?? "all"}
              href={tabHref(tab.value)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
              {tab.count !== undefined && (
                <Badge variant={isActive ? "default" : "secondary"} className="text-[10px] h-4 min-w-4 px-1">
                  {tab.count}
                </Badge>
              )}
            </a>
          );
        })}
      </div>

      {/* Agent totals */}
      {Object.keys(totalsByAgent).length > 0 && (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {Object.entries(totalsByAgent).map(([agentName, agentTotal]) => (
            <Card key={agentName}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{agentName}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{currencyFmt.format(agentTotal)}</div>
                <p className="text-xs text-muted-foreground">Encaissements validés</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Agent</TableHead>
            <TableHead>Contribuable</TableHead>
            <TableHead className="hidden md:table-cell">Taxe</TableHead>
            <TableHead>Mode</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="text-right">Montant</TableHead>
            {statutFilter === "provisoire" && (
              <TableHead>Actions</TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {encaissements.length === 0 ? (
            <TableRow>
              <TableCell colSpan={statutFilter === "provisoire" ? 8 : 7} className="text-center h-24 text-muted-foreground">
                Aucun encaissement trouvé.
              </TableCell>
            </TableRow>
          ) : (
            encaissements.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="whitespace-nowrap">
                  {format(new Date(e.date), "dd MMM yyyy HH:mm", { locale: fr })}
                </TableCell>
                <TableCell>{e.agentName}</TableCell>
                <TableCell>
                  <span className="font-medium">{e.contribuableName}</span>
                  {e.iuc && (
                    <div className="font-mono text-xs text-muted-foreground">{e.iuc}</div>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground hidden md:table-cell">
                  {e.typeTaxeLibelle ?? "—"}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className={providerBadgeClass(e.provider)}
                  >
                    {PROVIDER_LABELS[e.provider ?? "cash"] ?? "Espèces"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={STATUT_VARIANTS[e.statut]}>
                    {STATUT_LABELS[e.statut]}
                  </Badge>
                  {e.statut === "rejete" && e.motifRejet && (
                    <div className="text-xs text-destructive mt-0.5 max-w-[200px] truncate">{e.motifRejet}</div>
                  )}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {currencyFmt.format(e.montant)}
                </TableCell>
                {statutFilter === "provisoire" && (
                  <TableCell>
                    {e.statut === "provisoire" && (
                      <EncaissementActions encaissementId={e.id} />
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </main>
  );
}
