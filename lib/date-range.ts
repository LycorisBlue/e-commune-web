export type Periode =
  | "jour"
  | "semaine"
  | "mois"
  | "trimestre"
  | "annee"
  | "personnalise";

export const PERIODE_OPTIONS: { id: Periode; label: string }[] = [
  { id: "jour", label: "Aujourd'hui" },
  { id: "semaine", label: "Semaine" },
  { id: "mois", label: "Mois" },
  { id: "trimestre", label: "Trimestre" },
  { id: "annee", label: "Année" },
  { id: "personnalise", label: "Personnalisé" },
];

export const PERIODE_LABELS: Record<Periode, string> = {
  jour: "Aujourd'hui",
  semaine: "Cette semaine",
  mois: "Ce mois",
  trimestre: "Ce trimestre",
  annee: "Cette année",
  personnalise: "Personnalisé",
};

export function computeDateRange(
  periode: Periode,
  customFrom?: string,
  customTo?: string,
): { from: string; to: string } {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);

  switch (periode) {
    case "jour":
      return { from: today, to: today };

    case "semaine": {
      const day = now.getDay();
      const diffToMonday = day === 0 ? -6 : 1 - day;
      const monday = new Date(now);
      monday.setDate(now.getDate() + diffToMonday);
      return { from: monday.toISOString().slice(0, 10), to: today };
    }

    case "mois": {
      const first = new Date(now.getFullYear(), now.getMonth(), 1);
      return { from: first.toISOString().slice(0, 10), to: today };
    }

    case "trimestre": {
      const quarter = Math.floor(now.getMonth() / 3);
      const first = new Date(now.getFullYear(), quarter * 3, 1);
      return { from: first.toISOString().slice(0, 10), to: today };
    }

    case "annee": {
      const first = new Date(now.getFullYear(), 0, 1);
      return { from: first.toISOString().slice(0, 10), to: today };
    }

    case "personnalise":
      return { from: customFrom || today, to: customTo || today };

    default:
      return { from: today, to: today };
  }
}

export function isoToDatetime(date: string, endOfDay = false): string {
  if (date.includes("T")) return date;
  return endOfDay ? `${date}T23:59:59Z` : `${date}T00:00:00Z`;
}
