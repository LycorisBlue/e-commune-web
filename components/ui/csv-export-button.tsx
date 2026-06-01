"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { notify } from "@/lib/toast";

interface Props {
  apiPath: string;
  filename: string;
  label?: string;
  query?: Record<string, string>;
}

function buildCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.join(";"),
    ...rows.map((r) =>
      headers
        .map((h) => {
          const v = r[h];
          const s = v == null ? "" : String(v);
          return s.includes(";") || s.includes('"') || s.includes("\n")
            ? `"${s.replace(/"/g, '""')}"`
            : s;
        })
        .join(";"),
    ),
  ];
  return lines.join("\r\n");
}

export function CsvExportButton({
  apiPath,
  filename,
  label = "Exporter",
  query = {},
}: Props) {
  const [pending, setPending] = useState(false);

  const onExport = async () => {
    setPending(true);
    try {
      const params = new URLSearchParams({ ...query, limit: "1000" });
      const res = await fetch(`/api/proxy/${apiPath}?${params.toString()}`);
      if (!res.ok) {
        notify.error("Échec de l'export", `HTTP ${res.status}`);
        return;
      }
      const data = await res.json();
      const rows = Array.isArray(data) ? data : (data.data ?? []);
      if (rows.length === 0) {
        notify.info("Aucune donnée", "Rien à exporter pour ce filtre.");
        return;
      }
      const csv = buildCsv(rows);
      const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      notify.success("Export généré", `${rows.length} ligne(s) exportée(s)`);
    } catch (err) {
      notify.error(
        "Erreur réseau",
        err instanceof Error ? err.message : "Connexion impossible",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      className="gap-1.5"
      onClick={onExport}
      disabled={pending}
    >
      {pending ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <Download aria-hidden="true" className="size-3.5" />
      )}
      {pending ? "Export…" : label}
    </Button>
  );
}
