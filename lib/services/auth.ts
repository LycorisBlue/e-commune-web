import "server-only";

import { apiServer } from "@/lib/api/client";
import { AUTH_ENDPOINTS } from "@/lib/api/endpoints";
import { type User, UserSchema } from "@/lib/models/user";

/**
 * Service auth — exemple complet d'un service métier câblé sur `apiServer`.
 *
 * Dupliquer ce pattern pour chaque domaine (users, catalog, orders, ...).
 *
 * Convention :
 *   - Toutes les méthodes retournent des modèles Zod (ou un type composite)
 *   - Les erreurs HTTP sont laissées remonter en `ApiException`
 *   - Aucune dépendance UI (pas de toast, pas de redirect — c'est le job
 *     des Server Actions)
 */

export interface LoginResult {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const authService = {
  async login(input: {
    email: string;
    password: string;
  }): Promise<LoginResult> {
    const response = await apiServer.post<{
      user: unknown;
      access_token: string;
      refresh_token: string;
    }>(AUTH_ENDPOINTS.login, input, { skipAuth: true });

    const data = response.data;
    const user = UserSchema.parse(data.user);

    return {
      user,
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
    };
  },

  async me(): Promise<User> {
    const response = await apiServer.get<unknown>(AUTH_ENDPOINTS.me);
    return UserSchema.parse(response.data);
  },

  async logout(): Promise<void> {
    await apiServer.post<void>(AUTH_ENDPOINTS.logout);
  },
};
