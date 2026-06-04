"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { notify } from "@/lib/toast";

interface Props {
  from: string;
  to: string;
}

export function EncaissementsExportButton({ from, to }: Props) {
  const [pending, setPending] = useState(false);

  const onExport = async () => {
    setPending(true);
    try {
      const res = await fetch(`/api/proxy/export/sigcot?from=${from}&to=${to}`);
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        notify.error("Échec de l'export", txt || `HTTP ${res.status}`);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `encaissements-${from}-${to}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      notify.success("Export généré", `encaissements-${from}-${to}.xlsx`);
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
      {pending ? "Export…" : "Exporter"}
    </Button>
  );
}
