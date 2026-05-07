import { redirect } from "next/navigation";
import { SearchIcon, UsersIcon, XIcon, ArrowLeftIcon, ArrowRightIcon, QrCodeIcon } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

import { getSession } from "@/lib/auth/session";
import { contribuablesService } from "@/lib/services/contribuables";
import { typesTaxesService } from "@/lib/services/types-taxes";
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
import { EmptyState } from "@/components/ui/empty-state";
import { ContribuableFormDialog } from "@/components/contribuables/contribuable-form-dialog";
import { ContribuableQrDialog } from "@/components/contribuables/contribuable-qr-dialog";

export default async function ContribuablesPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await getSession();
  const role = session?.user.role;
  if (!session || !role || !(["regisseur", "dgs", "maire"] as string[]).includes(role)) {
    redirect(ROUTES.dashboard);
  }

  const searchParams = await props.searchParams;
  const search = typeof searchParams.search === "string" ? searchParams.search : undefined;
  const page = typeof searchParams.page === "string" ? parseInt(searchParams.page, 10) : 1;

  const [{ data: contribuables, total }, taxes] = await Promise.all([
    contribuablesService.list({ search, page, limit: 20 }),
    role === "regisseur" ? typesTaxesService.list() : Promise.resolve([]),
  ]);

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Contribuables</h1>
          <p className="text-sm text-muted-foreground">
            {total} contribuable{total > 1 ? "s" : ""} enregistré{total > 1 ? "s" : ""}.
          </p>
        </div>
        {role === "regisseur" && (
          <ContribuableFormDialog availableTaxes={taxes} />
        )}

        <form className="flex items-center gap-2">
          <div className="relative">
            <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <input
              type="search"
              name="search"
              placeholder="Rechercher par nom ou IUC..."
              defaultValue={search ?? ""}
              className="flex h-9 w-64 rounded-md border border-input bg-background pl-8 pr-3 py-1 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>
          <Button type="submit" size="sm" variant="secondary" className="gap-1.5">
            <SearchIcon className="size-3.5" />
            Rechercher
          </Button>
          {search && (
            <a href={ROUTES.contribuables}>
              <Button type="button" variant="outline" size="sm" className="gap-1.5">
                <XIcon className="size-3.5" />
                Réinitialiser
              </Button>
            </a>
          )}
        </form>
      </div>

      {contribuables.length === 0 && !search ? (
        <EmptyState
          icon={UsersIcon}
          title="Aucun contribuable enregistré"
          description="Les contribuables recensés apparaitront ici."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>IUC</TableHead>
              <TableHead>Nom</TableHead>
              <TableHead className="hidden md:table-cell">Activité</TableHead>
              <TableHead className="hidden lg:table-cell">Zone</TableHead>
              <TableHead>Types de taxes</TableHead>
              <TableHead className="hidden sm:table-cell">Compte portail</TableHead>
              <TableHead className="hidden lg:table-cell">Enregistré le</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contribuables.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                  {search ? `Aucun résultat pour "${search}"` : "Aucun contribuable enregistré."}
                </TableCell>
              </TableRow>
            ) : (
              contribuables.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-mono text-sm">{c.iuc}</TableCell>
                  <TableCell className="font-medium">{c.nom}</TableCell>
                  <TableCell className="text-muted-foreground hidden md:table-cell">{c.type_activite}</TableCell>
                  <TableCell className="text-muted-foreground hidden lg:table-cell">{c.zone ?? "—"}</TableCell>
                  <TableCell>
                    {c.types_taxes && c.types_taxes.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {c.types_taxes.map((t) => (
                          <Badge key={t.id} variant="secondary" className="text-xs">
                            {t.libelle}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {c.user_id ? (
                      <Badge variant="success">Oui</Badge>
                    ) : (
                      <Badge variant="secondary">Non</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground hidden lg:table-cell">
                    {c.created_at
                      ? format(new Date(c.created_at), "dd MMM yyyy", { locale: fr })
                      : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <ContribuableQrDialog
                      contribuableId={c.id}
                      nom={c.nom}
                      trigger={
                        <Button variant="ghost" size="icon-sm" aria-label="Voir le QR code">
                          <QrCodeIcon className="size-4" />
                        </Button>
                      }
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}

      {total > 20 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {Math.min((page - 1) * 20 + 1, total)}–{Math.min(page * 20, total)} sur {total}
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <a href={`${ROUTES.contribuables}?page=${page - 1}${search ? `&search=${search}` : ""}`}>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <ArrowLeftIcon className="size-3.5" />
                  Précédent
                </Button>
              </a>
            ) : (
              <Button variant="outline" size="sm" disabled className="gap-1.5">
                <ArrowLeftIcon className="size-3.5" />
                Précédent
              </Button>
            )}
            {page * 20 < total ? (
              <a href={`${ROUTES.contribuables}?page=${page + 1}${search ? `&search=${search}` : ""}`}>
                <Button variant="outline" size="sm" className="gap-1.5">
                  Suivant
                  <ArrowRightIcon className="size-3.5" />
                </Button>
              </a>
            ) : (
              <Button variant="outline" size="sm" disabled className="gap-1.5">
                Suivant
                <ArrowRightIcon className="size-3.5" />
              </Button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
