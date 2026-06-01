"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ROUTES } from "@/lib/routes";

interface SearchResult {
  id: string;
  iuc: string;
  nom: string;
  type_activite: string;
  zone: string | null;
}

export function SearchPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      setQuery("");
      setResults([]);
      inputRef.current?.focus();
    }, 80);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      const t = setTimeout(() => setResults([]), 0);
      return () => clearTimeout(t);
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/proxy/contribuables?search=${encodeURIComponent(q)}&limit=8`,
        );
        if (!res.ok) return;
        const data = await res.json();
        const rows = Array.isArray(data) ? data : (data.data ?? []);
        setResults(rows.slice(0, 8));
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [query]);

  const navigate = (result?: SearchResult) => {
    setOpen(false);
    if (result) {
      router.push(`${ROUTES.contribuables}?q=${encodeURIComponent(result.nom)}`);
    } else if (query.trim()) {
      router.push(`${ROUTES.contribuables}?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Ouvrir la recherche"
        className="hidden h-9 items-center gap-2 rounded-sm border border-border bg-background px-3 text-[13px] text-muted-foreground transition-colors hover:border-ring/50 hover:text-foreground lg:flex lg:w-[280px]"
      >
        <Search aria-hidden="true" className="size-[15px] shrink-0" />
        <span className="flex-1 truncate text-left">
          Rechercher contribuable, IUC…
        </span>
        <kbd className="ml-auto rounded-[3px] border border-border bg-card px-1.5 py-px font-mono text-[11px] text-muted-foreground">
          ⌘K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[540px] gap-0 p-0">
          <DialogHeader className="sr-only">
            <DialogTitle>Recherche</DialogTitle>
            <DialogDescription>
              Rechercher un contribuable par nom ou IUC
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center border-b border-border px-4">
            <Search
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") navigate();
                if (e.key === "Escape") setOpen(false);
              }}
              placeholder="Contribuable, IUC, NIF/CNI…"
              className="flex-1 bg-transparent px-3 py-4 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Effacer"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>

          <div className="max-h-[380px] overflow-y-auto">
            {loading ? (
              <p className="px-4 py-3 text-sm text-muted-foreground">
                Recherche…
              </p>
            ) : results.length > 0 ? (
              <ul role="listbox" aria-label="Résultats">
                {results.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      role="option"
                      onClick={() => navigate(r)}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-muted"
                    >
                      <span
                        aria-hidden="true"
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground"
                      >
                        {(r.nom[0] ?? "?").toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-medium text-foreground">
                          {r.nom}
                        </div>
                        <div className="truncate text-[11px] text-muted-foreground">
                          {r.iuc}
                          {r.zone ? ` · ${r.zone}` : ""}
                          {r.type_activite ? ` · ${r.type_activite}` : ""}
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            ) : query.trim() ? (
              <p className="px-4 py-4 text-center text-sm text-muted-foreground">
                Aucun résultat pour &laquo;&nbsp;{query}&nbsp;&raquo;
              </p>
            ) : (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                Tapez le nom ou l&apos;IUC d&apos;un contribuable…
              </p>
            )}
          </div>

          {results.length > 0 && (
            <div className="border-t border-border px-4 py-2.5">
              <button
                type="button"
                onClick={() => navigate()}
                className="text-xs text-primary hover:underline"
              >
                Voir tous les résultats pour &laquo;&nbsp;{query}&nbsp;&raquo;
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
