import {
  CheckCircle2,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cached } from "@/lib/cache/server";
import { contribuablesService } from "@/lib/services/contribuables";

const getGeo = cached(() => contribuablesService.getContribuablesGeo(), {
  key: ["contribuables", "geo"],
  tags: ["contribuables_geo"],
  ttl: 120,
});

interface Projection {
  minLng: number;
  maxLng: number;
  minLat: number;
  maxLat: number;
}

function project(
  lat: number,
  lng: number,
  proj: Projection,
): { x: number; y: number } {
  const xRange = proj.maxLng - proj.minLng || 1;
  const yRange = proj.maxLat - proj.minLat || 1;
  const x = 5 + ((lng - proj.minLng) / xRange) * 90;
  const y = 5 + ((proj.maxLat - lat) / yRange) * 90;
  return { x, y };
}

function Pin({ color, size = 18 }: { color: string; size?: number }) {
  const h = (size * 22) / 18;
  return (
    <svg width={size} height={h} viewBox="0 0 18 22" aria-hidden="true">
      <path
        d="M9 0 C 4 0 0 4 0 9 C 0 14 9 22 9 22 C 9 22 18 14 18 9 C 18 4 14 0 9 0 Z"
        fill={color}
        stroke="#fff"
        strokeWidth={1.3}
      />
      <circle cx="9" cy="9" r="3.3" fill="#fff" />
    </svg>
  );
}

export default async function CartePage() {
  const points = await getGeo();
  const aJour = points.filter((p) => p.statut === "a_jour").length;
  const enRetard = points.filter((p) => p.statut === "en_retard").length;

  const lats = points.map((p) => p.lat).filter((v) => Number.isFinite(v));
  const lngs = points.map((p) => p.lng).filter((v) => Number.isFinite(v));
  const proj: Projection =
    lats.length > 0
      ? {
          minLng: Math.min(...lngs),
          maxLng: Math.max(...lngs),
          minLat: Math.min(...lats),
          maxLat: Math.max(...lats),
        }
      : { minLng: 0, maxLng: 1, minLat: 0, maxLat: 1 };

  return (
    <div className="flex h-full">
      <aside className="flex w-[280px] shrink-0 flex-col overflow-y-auto border-r border-border bg-card p-5">
        <div className="mb-6">
          <h2 className="m-0 mb-1 text-lg font-semibold text-foreground">
            Cartographie
          </h2>
          <p className="m-0 text-xs text-muted-foreground">
            {points.length} contribuable{points.length > 1 ? "s" : ""}{" "}
            géolocalisé{points.length > 1 ? "s" : ""}
          </p>
        </div>

        <div className="mb-5">
          <Label htmlFor="carto-search" className="mb-2 text-xs">
            Recherche
          </Label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 size-[14px] -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="carto-search"
              type="search"
              placeholder="Nom ou IUC…"
              className="h-9 pl-8 text-sm"
            />
          </div>
        </div>

        <div className="mb-5">
          <span className="mb-2 block text-xs font-medium text-foreground">
            Statut de paiement
          </span>
          <ul>
            <li className="flex items-center gap-2.5 py-2 text-[13px]">
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-full bg-success"
              />
              À jour
              <span className="ml-auto font-mono text-xs text-muted-foreground">
                {aJour}
              </span>
            </li>
            <li className="flex items-center gap-2.5 py-2 text-[13px]">
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-full bg-destructive"
              />
              En retard
              <span className="ml-auto font-mono text-xs text-muted-foreground">
                {enRetard}
              </span>
            </li>
          </ul>
        </div>

        <Button variant="outline" className="w-full gap-2">
          <RefreshCw aria-hidden="true" className="size-3.5" />
          Réinitialiser
        </Button>
      </aside>

      <div
        className="relative flex-1 overflow-hidden"
        style={{ background: "#EEF3F0" }}
        role="application"
        aria-label="Carte des contribuables"
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          <path
            d="M 0 75 Q 30 70 50 80 T 100 78"
            stroke="#BDD8E8"
            strokeWidth={2.5}
            fill="none"
          />
          <path d="M 0 50 L 100 50" stroke="#fff" strokeWidth={1.2} />
          <path d="M 50 0 L 50 100" stroke="#fff" strokeWidth={1.2} />
        </svg>

        {points.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="rounded-md border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
              Aucun contribuable géolocalisé.
            </p>
          </div>
        ) : (
          points.map((p) => {
            const { x, y } = project(p.lat, p.lng, proj);
            return (
              <div
                key={p.id}
                className="absolute"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: "translate(-50%, -100%)",
                }}
                title={`${p.nom} · ${p.activite}`}
              >
                <Pin color={p.statut === "a_jour" ? "#16A34A" : "#DC2626"} />
              </div>
            );
          })
        )}

        <div className="absolute right-4 top-4 flex flex-col gap-2">
          <div className="overflow-hidden rounded-md border border-border bg-card">
            <button
              type="button"
              aria-label="Zoom avant"
              className="flex size-9 items-center justify-center border-b border-border text-foreground hover:bg-muted"
            >
              <Plus aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Réinitialiser la vue"
              className="flex size-9 items-center justify-center text-foreground hover:bg-muted"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>

        <div className="absolute bottom-4 left-4 rounded-md border border-border bg-card p-3 text-xs">
          <div className="mb-2 font-semibold text-foreground">Légende</div>
          <div className="mb-1 flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full bg-success"
            />
            À jour
          </div>
          <div className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full bg-destructive"
            />
            En retard
          </div>
        </div>
      </div>

      <CheckCircle2 className="hidden" aria-hidden="true" />
    </div>
  );
}
