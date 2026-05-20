"use client";

import { useTransition } from "react";
import { Loader2, Zap } from "lucide-react";

import { generateRolesAction } from "@/app/actions/patente-actions";
import { Button } from "@/components/ui/button";
import { notify } from "@/lib/toast";

export function GenerateButton() {
  const [pending, startTransition] = useTransition();

  const onClick = () => {
    if (
      !window.confirm(
        "Générer les rôles de patente pour la période en cours ?",
      )
    )
      return;
    startTransition(async () => {
      const r = await generateRolesAction();
      if (r.success) notify.success("Rôles générés", r.message);
      else notify.error("Erreur", r.message);
    });
  };

  return (
    <Button size="sm" className="gap-1.5" onClick={onClick} disabled={pending}>
      {pending ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <Zap aria-hidden="true" className="size-3.5" />
      )}
      {pending ? "Génération…" : "Générer les rôles"}
    </Button>
  );
}
