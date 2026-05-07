"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { generateRolesAction } from "@/app/actions/patente-actions";
import { notify } from "@/lib/toast";
import { SettingsIcon } from "lucide-react";

export function GenerateRolesButton() {
  const [state, formAction, pending] = useActionState(
    async () => {
      const result = await generateRolesAction();
      return result;
    },
    null
  );

  useEffect(() => {
    if (state?.success) {
      notify.success(state.message);
    } else if (state?.success === false) {
      notify.error(state.message);
    }
  }, [state]);

  return (
    <form action={formAction}>
      <Button type="submit" disabled={pending} className="gap-2">
        {pending ? <Spinner aria-hidden="true" /> : <SettingsIcon className="size-4" />}
        Générer les avis
      </Button>
    </form>
  );
}
