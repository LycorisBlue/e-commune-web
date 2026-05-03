/**
 * Erreur typée levée par toutes les méthodes du client API.
 *
 * Permet de réagir au statut HTTP sans inspecter manuellement la réponse :
 * ```ts
 * try {
 *   await apiServer.get("/users");
 * } catch (e) {
 *   if (e instanceof ApiException && e.isUnauthorized) redirect(ROUTES.login);
 * }
 * ```
 */
export class ApiException extends Error {
  readonly statusCode: number;
  readonly errors: Record<string, string[]> | null;
  readonly payload: unknown;

  constructor(
    message: string,
    statusCode: number,
    options: {
      errors?: Record<string, string[]> | null;
      payload?: unknown;
    } = {},
  ) {
    super(message);
    this.name = "ApiException";
    this.statusCode = statusCode;
    this.errors = options.errors ?? null;
    this.payload = options.payload;
  }

  get isUnauthorized(): boolean {
    return this.statusCode === 401;
  }

  get isForbidden(): boolean {
    return this.statusCode === 403;
  }

  get isNotFound(): boolean {
    return this.statusCode === 404;
  }

  get isValidation(): boolean {
    return this.statusCode === 422;
  }

  get isNetworkError(): boolean {
    return this.statusCode === 0;
  }

  get isServerError(): boolean {
    return this.statusCode >= 500;
  }
}

/** Construit le message d'erreur à partir du payload + du statut HTTP. */
export function getErrorMessage(statusCode: number, payload: unknown): string {
  if (payload && typeof payload === "object" && "message" in payload) {
    const msg = (payload as { message?: unknown }).message;
    if (typeof msg === "string" && msg.length > 0) return msg;
    if (Array.isArray(msg)) return msg.join(", ");
  }

  switch (statusCode) {
    case 0:
      return "Connexion au serveur impossible. Vérifiez votre connexion internet.";
    case 400:
      return "Requête invalide";
    case 401:
      return "Identifiants incorrects ou session expirée";
    case 403:
      return "Accès refusé";
    case 404:
      return "Ressource introuvable";
    case 422:
      return "Données invalides";
    case 429:
      return "Trop de tentatives. Veuillez réessayer plus tard.";
    case 500:
      return "Erreur serveur. Veuillez réessayer.";
    default:
      return "Une erreur est survenue. Veuillez réessayer.";
  }
}
