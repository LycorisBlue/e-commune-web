"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <AlertCircle className="size-10 text-destructive" aria-hidden="true" />
      <h2 className="text-lg font-semibold text-foreground">
        Impossible de charger le journal d&apos;audit
      </h2>
      <p className="max-w-md text-sm text-muted-foreground">
        {error.message || "Erreur inconnue."}
      </p>
      <Button onClick={reset} size="sm" className="gap-1.5">
        <RefreshCw className="size-3.5" aria-hidden="true" />
        Réessayer
      </Button>
    </div>
  );
}
