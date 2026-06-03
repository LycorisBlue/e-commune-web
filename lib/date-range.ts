export type Periode =
  | "jour"
  | "semaine"
  | "quinzaine"
  | "mois"
  | "bimestre"
  | "trimestre"
  | "quadrimestre"
  | "semestre"
  | "annee"
  | "personnalise";

export const PERIODE_OPTIONS: { id: Periode; label: string }[] = [
  { id: "jour",         label: "Jour" },
  { id: "semaine",      label: "Semaine" },
  { id: "quinzaine",    label: "Quinzaine" },
  { id: "mois",         label: "Mois" },
  { id: "bimestre",     label: "Bimestre" },
  { id: "trimestre",    label: "Trimestre" },
  { id: "quadrimestre", label: "Quadrimestre" },
  { id: "semestre",     label: "Semestre" },
  { id: "annee",        label: "Année" },
  { id: "personnalise", label: "Personnalisé" },
];

export const PERIODE_LABELS: Record<Periode, string> = {
  jour:         "Aujourd'hui",
  semaine:      "Cette semaine",
  quinzaine:    "Cette quinzaine",
  mois:         "Ce mois",
  bimestre:     "Ce bimestre",
  trimestre:    "Ce trimestre",
  quadrimestre: "Ce quadrimestre",
  semestre:     "Ce semestre",
  annee:        "Cette année",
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

    case "quinzaine": {
      const first = new Date(now);
      first.setDate(now.getDate() - 14);
      return { from: first.toISOString().slice(0, 10), to: today };
    }

    case "mois": {
      const first = new Date(now.getFullYear(), now.getMonth(), 1);
      return { from: first.toISOString().slice(0, 10), to: today };
    }

    case "bimestre": {
      const bimestre = Math.floor(now.getMonth() / 2);
      const first = new Date(now.getFullYear(), bimestre * 2, 1);
      return { from: first.toISOString().slice(0, 10), to: today };
    }

    case "trimestre": {
      const quarter = Math.floor(now.getMonth() / 3);
      const first = new Date(now.getFullYear(), quarter * 3, 1);
      return { from: first.toISOString().slice(0, 10), to: today };
    }

    case "quadrimestre": {
      const quad = Math.floor(now.getMonth() / 4);
      const first = new Date(now.getFullYear(), quad * 4, 1);
      return { from: first.toISOString().slice(0, 10), to: today };
    }

    case "semestre": {
      const isS1 = now.getMonth() < 6;
      const first = new Date(now.getFullYear(), isS1 ? 0 : 6, 1);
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
