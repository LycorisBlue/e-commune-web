"use client";

import { useTransition } from "react";
import { MoreVertical, UserCheck, UserX } from "lucide-react";

import { toggleAgentAction } from "@/app/actions/agent-actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { notify } from "@/lib/toast";

interface Props {
  agentId: string;
  actif: boolean;
}

export function AgentActionsMenu({ agentId, actif }: Props) {
  const [pending, startTransition] = useTransition();

  const toggle = () => {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("id", agentId);
      fd.set("actif", String(actif));
      try {
        await toggleAgentAction(fd);
        notify.success(actif ? "Agent désactivé" : "Agent réactivé");
      } catch {
        notify.error("Erreur", "Impossible de modifier l'état de l'agent.");
      }
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Plus d'options"
          disabled={pending}
        >
          <MoreVertical className="size-3.5" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            toggle();
          }}
          variant={actif ? "destructive" : "default"}
          disabled={pending}
        >
          {actif ? (
            <>
              <UserX aria-hidden="true" />
              Désactiver le compte
            </>
          ) : (
            <>
              <UserCheck aria-hidden="true" />
              Réactiver le compte
            </>
          )}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
