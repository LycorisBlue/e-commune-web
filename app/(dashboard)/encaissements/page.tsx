import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  Download,
  FileDown,
  XCircle,
} from "lucide-react";
import Link from "next/link";

import { EncaissementsTable } from "@/components/encaissements/encaissements-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cached } from "@/lib/cache/server";
import { ROUTES } from "@/lib/routes";
import { encaissementsService } from "@/lib/services/encaissements";
import { fcfa } from "@/lib/utils";

const PAGE_SIZE = 30;

const getEnc = cached(
  (date?: string, statut?: string, page?: number) =>
    encaissementsService.getEncaissements({
      date,
      statut,
      page,
      limit: PAGE_SIZE,
    }),
  { key: ["encaissements", "list"], tags: ["encaissements_list"], ttl: 15 },
);

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

interface PageProps {
  searchParams: Promise<{
    date?: string;
    tab?: string;
    page?: string;
  }>;
}

export default async function EncaissementsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const date = sp.date || todayIso();
  const tab = sp.tab && sp.tab !== "all" ? sp.tab : undefined;
  const page = Math.max(1, Number(sp.page) || 1);

  const [
    { data: enc, total },
    provisoireRes,
    valideRes,
    rejeteRes,
  ] = await Promise.all([
    getEnc(date, tab, page),
    encaissementsService.getEncaissements({
      date,
      statut: "provisoire",
      page: 1,
      limit: 1,
    }),
    encaissementsService.getEncaissements({
      date,
      statut: "valide",
      page: 1,
      limit: 1,
    }),
    encaissementsService.getEncaissements({
      date,
      statut: "rejete",
      page: 1,
      limit: 1,
    }),
  ]);

  const totalDuJour =
    valideRes.data.reduce((a, b) => a + b.montant, 0) +
    provisoireRes.data.reduce((a, b) => a + b.montant, 0);

  const tabs = [
    {
      id: "provisoire",
      label: "En attente",
      count: provisoireRes.total,
    },
    { id: "valide", label: "Validés", count: valideRes.total },
    { id: "rejete", label: "Rejetés", count: rejeteRes.total },
    {
      id: "all",
      label: "Tous",
      count: provisoireRes.total + valideRes.total + rejeteRes.total,
    },
  ];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Encaissements
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Validation, suivi et rapprochement comptable
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Download aria-hidden="true" className="size-3.5" />
            Exporter
          </Button>
          <Button asChild size="sm" className="gap-1.5">
            <Link href={ROUTES.exportSigcot}>
              <FileDown aria-hidden="true" className="size-3.5" />
              Export SIGCOT
            </Link>
          </Button>
        </div>
      </header>

      <section
        aria-label="Résumé du jour"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <Card className="gap-3 py-5">
          <CardContent className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted-foreground">
              Total du jour
            </span>
            <span className="inline-flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Coins className="size-[15px]" aria-hidden="true" />
            </span>
          </CardContent>
          <CardContent>
            <div className="text-[28px] font-bold tracking-tight text-foreground">
              {fcfa(totalDuJour)}
            </div>
          </CardContent>
        </Card>

        <Card className="gap-3 border-l-[3px] border-l-warning py-5">
          <CardContent className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted-foreground">
              Provisoires
            </span>
            <AlertTriangle
              aria-hidden="true"
              className="size-[15px] text-warning-foreground"
            />
          </CardContent>
          <CardContent>
            <div className="text-[28px] font-bold tracking-tight text-warning-foreground">
              {provisoireRes.total}
            </div>
            <div className="mt-1 font-mono text-xs text-muted-foreground">
              à valider
            </div>
          </CardContent>
        </Card>

        <Card className="gap-3 border-l-[3px] border-l-success py-5">
          <CardContent className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted-foreground">
              Validés
            </span>
            <CheckCircle2
              aria-hidden="true"
              className="size-[15px] text-success"
            />
          </CardContent>
          <CardContent>
            <div className="text-[28px] font-bold tracking-tight text-success">
              {valideRes.total}
            </div>
          </CardContent>
        </Card>

        <Card className="gap-3 border-l-[3px] border-l-destructive py-5">
          <CardContent className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted-foreground">
              Rejetés
            </span>
            <XCircle
              aria-hidden="true"
              className="size-[15px] text-destructive"
            />
          </CardContent>
          <CardContent>
            <div className="text-[28px] font-bold tracking-tight text-destructive">
              {rejeteRes.total}
            </div>
          </CardContent>
        </Card>
      </section>

      <EncaissementsTable
        encaissements={enc}
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
        date={date}
        activeTab={sp.tab || "all"}
        tabs={tabs}
      />
    </div>
  );
}
