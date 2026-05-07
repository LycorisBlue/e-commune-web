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
    const { IS_DEV, kBypassAuth } = await import("@/lib/dev-flags");
    
    if (IS_DEV && kBypassAuth) {
      // Mock Users
      let role: "maire" | "dgs" | "regisseur" = "maire";
      if (input.email.includes("dgs")) role = "dgs";
      if (input.email.includes("regisseur")) role = "regisseur";

      const mockUser = {
        id: `mock-${role}-123`,
        firstname: "Test",
        lastname: role.toUpperCase(),
        email: input.email || `${role}@ecommune.ci`,
        role: role,
      };

      return {
        user: UserSchema.parse(mockUser),
        accessToken: "mock-access-token",
        refreshToken: "mock-refresh-token",
      };
    }

    const response = await apiServer.post<{
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      user: any;
      access_token: string;
      refresh_token: string;
    }>(AUTH_ENDPOINTS.login, input, { skipAuth: true });

    // Le backend retourne parfois directement l'objet sans le wrapper data
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rawResponse = response as any;
    const data = rawResponse.data || rawResponse;
    
    // Convertir les champs de l'API pour qu'ils matchent notre UserSchema
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const apiUser = data.user as any;
    const mappedUser = {
      id: apiUser.id,
      firstname: apiUser.prenom || apiUser.firstname || "",
      lastname: apiUser.nom || apiUser.lastname || "",
      email: apiUser.email || apiUser.iuc || "",
      role: apiUser.role || "contribuable",
    };

    const user = UserSchema.parse(mappedUser);

    return {
      user,
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
    };
  },

  async me(): Promise<User> {
    const response = await apiServer.get<unknown>(AUTH_ENDPOINTS.me);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rawResponse = response as any;
    const data = rawResponse.data || rawResponse;
    const apiUser = data.user || data;
    
    const mappedUser = {
      id: apiUser.id,
      firstname: apiUser.prenom || apiUser.firstname || "",
      lastname: apiUser.nom || apiUser.lastname || "",
      email: apiUser.email || apiUser.iuc || "",
      role: apiUser.role || "contribuable",
    };
    return UserSchema.parse(mappedUser);
  },

  async logout(): Promise<void> {
    const { IS_DEV, kBypassAuth } = await import("@/lib/dev-flags");
    if (IS_DEV && kBypassAuth) return;
    const { getRefreshToken } = await import("@/lib/auth/tokens");
    const refreshToken = await getRefreshToken();
    await apiServer.post<void>(AUTH_ENDPOINTS.logout, { refresh_token: refreshToken });
  },
};
