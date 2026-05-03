"use client";

import { toast } from "sonner";

/**
 * Wrapper sémantique au-dessus de `sonner`.
 *
 * Équivalent de `AppToast` côté Flutter — centralise les notifications pour
 * pouvoir changer d'implémentation sans toucher au code consommateur.
 *
 * Usage :
 * ```ts
 * import { notify } from "@/lib/toast";
 * notify.success("Utilisateur créé");
 * notify.error("Échec de la connexion");
 * ```
 */
export const notify = {
  success: (message: string, description?: string) =>
    toast.success(message, { description }),
  error: (message: string, description?: string) =>
    toast.error(message, { description }),
  info: (message: string, description?: string) =>
    toast.info(message, { description }),
  warning: (message: string, description?: string) =>
    toast.warning(message, { description }),
};
