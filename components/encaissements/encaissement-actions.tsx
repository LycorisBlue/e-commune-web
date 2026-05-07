"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { notify } from "@/lib/toast";
import {
  validerEncaissementAction,
  rejeterEncaissementAction,
} from "@/app/actions/encaissement-actions";

interface EncaissementActionsProps {
  encaissementId: string;
}

export function EncaissementActions({ encaissementId }: EncaissementActionsProps) {
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [motif, setMotif] = useState("");
  const [pendingValider, startValider] = useTransition();
  const [pendingRejeter, startRejeter] = useTransition();

  function handleValider() {
    const fd = new FormData();
    fd.set("id", encaissementId);
    startValider(async () => {
      const res = await validerEncaissementAction({ success: false, message: "" }, fd);
      if (res.success) notify.success(res.message);
      else notify.error(res.message);
    });
  }

  function handleRejeter() {
    if (!showRejectInput) {
      setShowRejectInput(true);
      return;
    }
    const fd = new FormData();
    fd.set("id", encaissementId);
    fd.set("motif", motif);
    startRejeter(async () => {
      const res = await rejeterEncaissementAction({ success: false, message: "" }, fd);
      if (res.success) {
        notify.success(res.message);
        setShowRejectInput(false);
        setMotif("");
      } else {
        notify.error(res.message);
      }
    });
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-1.5">
        <Button
          size="sm"
          className="h-7 text-xs px-2.5"
          disabled={pendingValider || pendingRejeter}
          onClick={handleValider}
        >
          {pendingValider ? <Spinner /> : "Valider"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs px-2.5 border-destructive text-destructive hover:bg-destructive/10"
          disabled={pendingValider || pendingRejeter}
          onClick={handleRejeter}
        >
          {pendingRejeter ? <Spinner /> : showRejectInput ? "Confirmer" : "Rejeter"}
        </Button>
        {showRejectInput && (
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-xs px-2"
            onClick={() => { setShowRejectInput(false); setMotif(""); }}
          >
            Annuler
          </Button>
        )}
      </div>
      {showRejectInput && (
        <Input
          className="h-7 text-xs"
          placeholder="Motif du rejet (optionnel)"
          value={motif}
          onChange={(e) => setMotif(e.target.value)}
          autoFocus
        />
      )}
    </div>
  );
}
