"use client";

import { useEffect, useRef, useState } from "react";
import { Search, User, X } from "lucide-react";

interface Contribuable {
  id: string;
  iuc: string;
  nom: string;
  type_activite: string;
  zone: string | null;
}

interface Props {
  selectedId?: string;
  selectedNom?: string;
  onSelect: (id: string, nom: string) => void;
  onClear: () => void;
}

export function ContribuableSelect({
  selectedId,
  selectedNom,
  onSelect,
  onClear,
}: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Contribuable[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  /* Fermer si clic en dehors */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* Recherche debounced */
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
        const rows: Contribuable[] = Array.isArray(data)
          ? data
          : (data.data ?? []);
        setResults(rows.slice(0, 8));
        setFocused(-1);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  const pick = (c: Contribuable) => {
    onSelect(c.id, c.nom);
    setOpen(false);
    setQuery("");
    setResults([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocused((p) => Math.min(p + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocused((p) => Math.max(p - 1, 0));
    } else if (e.key === "Enter" && focused >= 0) {
      e.preventDefault();
      pick(results[focused]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
    }
  };

  /* Cas : un contribuable est déjà sélectionné → afficher badge */
  if (selectedId && selectedNom) {
    return (
      <span className="inline-flex max-w-full items-center gap-1.5 rounded-sm border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
        <User className="size-3 shrink-0" aria-hidden="true" />
        <span className="truncate">{selectedNom}</span>
        <button
          type="button"
          onClick={onClear}
          aria-label={`Retirer le filtre contribuable ${selectedNom}`}
          className="ml-0.5 rounded-sm text-primary/70 hover:text-primary"
        >
          <X className="size-3" />
        </button>
      </span>
    );
  }

  return (
    <div ref={containerRef} className="relative max-w-full">
      <div className="flex h-7 items-center gap-1.5 rounded-sm border border-border bg-background px-2.5 text-[13px] text-muted-foreground focus-within:border-ring/50 focus-within:text-foreground">
        <Search className="size-3 shrink-0" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Filtrer par contribuable…"
          aria-label="Rechercher un contribuable"
          aria-autocomplete="list"
          className="w-36 min-w-0 bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground sm:w-40"
        />
        {query ? (
          <button
            type="button"
            onClick={() => { setQuery(""); setResults([]); }}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Effacer"
          >
            <X className="size-3" />
          </button>
        ) : null}
      </div>

      {open && (loading || results.length > 0 || query.trim()) && (
        <div className="absolute left-0 top-full z-50 mt-1 w-[min(18rem,calc(100vw-2rem))] rounded-md border border-border bg-card shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
          {loading ? (
            <p className="px-3 py-2 text-xs text-muted-foreground">
              Recherche…
            </p>
          ) : results.length > 0 ? (
            <ul
              ref={listRef}
              role="listbox"
              aria-label="Contribuables"
              className="max-h-56 overflow-y-auto py-1"
            >
              {results.map((c, i) => (
                <li key={c.id} role="option" aria-selected={i === focused}>
                  <button
                    type="button"
                    onMouseEnter={() => setFocused(i)}
                    onClick={() => pick(c)}
                    className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm ${
                      i === focused ? "bg-muted" : "hover:bg-muted/60"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground"
                    >
                      {(c.nom[0] ?? "?").toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-medium text-foreground">
                        {c.nom}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {c.iuc}
                        {c.zone ? ` · ${c.zone}` : ""}
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : query.trim() ? (
            <p className="px-3 py-2 text-xs text-muted-foreground">
              Aucun résultat pour &laquo;&nbsp;{query}&nbsp;&raquo;
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
