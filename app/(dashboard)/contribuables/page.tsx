import {
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
} from "lucide-react";

import Link from "next/link";

import { ContribuableCreateDialog } from "@/components/contribuables/contribuable-create-dialog";
import { ContribuableQrDialog } from "@/components/contribuables/contribuable-qr-dialog";
import { ContribuablesFilters } from "@/components/contribuables/contribuables-filters";
import { Button } from "@/components/ui/button";
import { CsvExportButton } from "@/components/ui/csv-export-button";
import { ROUTES } from "@/lib/routes";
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
import { contribuablesService } from "@/lib/services/contribuables";
import { typesTaxesService } from "@/lib/services/types-taxes";
import { formatDateFr } from "@/lib/utils";

const PAGE_SIZE = 20;

const getList = cached(
  (token: string, search?: string, zone?: string, typeActivite?: string, page?: number) =>
    contribuablesService.list({ search, zone, typeActivite, page, limit: PAGE_SIZE }, token),
  { key: ["contribuables", "list"], tags: ["contribuables_list"], ttl: 60 },
);

const getMeta = cached(
  (token: string) =>
    Promise.all([
      contribuablesService.getZones(token),
      contribuablesService.getActivites(token),
    ]),
  { key: ["contribuables", "meta"], tags: ["contribuables_list"], ttl: 300 },
);

const getTypesTaxes = cached(
  (token: string) => typesTaxesService.list(false, token),
  { key: ["types-taxes", "actifs"], tags: ["types_taxes"], ttl: 600 },
);

function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

interface PageProps {
  searchParams: Promise<{ q?: string; zone?: string; activite?: string; page?: string }>;
}

export default async function ContribuablesPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const search = sp.q?.trim() || undefined;
  const zone = sp.zone?.trim() || undefined;
  const activite = sp.activite?.trim() || undefined;
  const token = await getAccessToken();

  const [{ data: contribuables, total }, typesTaxes, [zones, activites]] = await Promise.all([
    getList(token ?? "", search, zone, activite, page),
    getTypesTaxes(token ?? ""),
    getMeta(token ?? ""),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const startIdx = total > 0 ? (page - 1) * PAGE_SIZE + 1 : 0;
  const endIdx = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Contribuables
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {total} contribuable{total > 1 ? "s" : ""} enregistré
            {total > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <CsvExportButton
            apiPath="contribuables"
            filename={`contribuables-${new Date().toISOString().slice(0, 10)}.csv`}
            query={search ? { search } : {}}
          />
          <ContribuableCreateDialog typesTaxes={typesTaxes} />
        </div>
      </header>

      {/* Filtres — en haut de page, s'appliquent aux stats et au tableau */}
      <ContribuablesFilters
        initialSearch={search ?? ""}
        initialZone={zone ?? ""}
        initialActivite={activite ?? ""}
        zones={zones}
        activites={activites}
        totalShown={contribuables.length}
        total={total}
      />

      <section
        aria-label="Statistiques"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        {[
          { label: "Total contribuables", value: String(total) },
          { label: "Page courante", value: `${page}/${totalPages}` },
          { label: "Affichés", value: String(contribuables.length) },
          { label: "Types de taxes", value: String(typesTaxes.length) },
        ].map((s) => (
          <Card key={s.label} className="gap-0 py-4">
            <CardContent>
              <div className="mb-1.5 text-xs text-muted-foreground">
                {s.label}
              </div>
              <div className="text-2xl font-bold text-foreground">
                {s.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card className="gap-0 py-0">

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>IUC</TableHead>
              <TableHead>Contribuable</TableHead>
              <TableHead>Activité</TableHead>
              <TableHead>Zone</TableHead>
              <TableHead>Recensé le</TableHead>
              <TableHead>Agent</TableHead>
              <TableHead className="w-20 text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contribuables.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  Aucun contribuable.{" "}
                  {search
                    ? "Essayez une autre recherche."
                    : "Cliquez sur Nouveau contribuable pour démarrer."}
                </TableCell>
              </TableRow>
            ) : (
              contribuables.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-mono text-xs font-semibold text-primary">
                    {c.iuc}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="inline-flex size-[30px] items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground"
                      >
                        {initials(c.nom)}
                      </span>
                      <span className="text-[13px] font-medium text-foreground">
                        {c.nom}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {c.type_activite}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5 text-xs text-foreground">
                      <MapPin
                        aria-hidden="true"
                        className="size-3 text-muted-foreground/70"
                      />
                      {c.zone ?? "—"}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDateFr(c.created_at)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {c.agent_nom
                      ? `${c.agent_prenom ?? ""} ${c.agent_nom}`.trim()
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <ContribuableQrDialog
                        contribuable={{
                          id: c.id,
                          nom: c.nom,
                          iuc: c.iuc,
                          type_activite: c.type_activite,
                          zone: c.zone ?? null,
                          created_at: c.created_at ?? null,
                        }}
                      />
                      <Button
                        asChild
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Voir les encaissements"
                      >
                        <Link href={ROUTES.contribuable(c.id)}>
                          <Eye className="size-3.5" aria-hidden="true" />
                        </Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
          <span className="text-xs text-muted-foreground">
            {total > 0
              ? `${startIdx}-${endIdx} sur ${total} · ${PAGE_SIZE} par page`
              : "Aucun résultat"}
          </span>
          <div className="flex gap-1">
            <Button
              asChild
              variant="outline"
              size="icon-sm"
              disabled={page <= 1}
            >
              <a
                href={`?q=${search ?? ""}&page=${Math.max(1, page - 1)}`}
                aria-disabled={page <= 1}
                aria-label="Page précédente"
              >
                <ChevronLeft className="size-3.5" aria-hidden="true" />
              </a>
            </Button>
            <span className="inline-flex h-7 min-w-8 items-center justify-center rounded-md border border-input px-2 text-xs font-medium text-foreground">
              {page} / {totalPages}
            </span>
            <Button
              asChild
              variant="outline"
              size="icon-sm"
              disabled={page >= totalPages}
            >
              <a
                href={`?q=${search ?? ""}&page=${Math.min(totalPages, page + 1)}`}
                aria-disabled={page >= totalPages}
                aria-label="Page suivante"
              >
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
