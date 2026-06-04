import { SimulateurForm } from "./simulateur-form";

export default function SimulateurPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Simulateur de scénarios</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Estimez l&apos;impact d&apos;un recensement, d&apos;une hausse de tarifs ou d&apos;une meilleure discipline de collecte
        </p>
      </header>
      <SimulateurForm />
    </div>
  );
}
