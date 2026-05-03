import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const KPIS = [
  { label: "Utilisateurs actifs", value: "—", description: "30 derniers jours" },
  { label: "Tickets ouverts", value: "—", description: "À traiter" },
  { label: "Revenu", value: "—", description: "Mois en cours" },
  { label: "Erreurs", value: "—", description: "Dernière heure" },
] as const;

export default function DashboardPage() {
  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Tableau de bord
        </h1>
        <p className="text-sm text-muted-foreground">
          Aperçu rapide de l&apos;activité.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map((kpi) => (
          <Card key={kpi.label}>
            <CardHeader>
              <CardDescription>{kpi.label}</CardDescription>
              <CardTitle className="text-3xl">{kpi.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {kpi.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
