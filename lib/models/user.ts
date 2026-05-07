import { z } from "zod";

/**
 * Schéma utilisateur — base de toute la couche auth + UserMenu.
 *
 * Pattern à dupliquer pour chaque entité métier :
 *   - Schéma Zod (single source of truth pour le runtime + le type)
 *   - Helpers dérivés (initials, fullName, etc.) pour l'affichage
 */
export const UserRoleSchema = z.enum(["maire", "dgs", "regisseur", "agent_collecteur", "contribuable"]);

export const UserSchema = z.object({
  id: z.string(),
  firstname: z.string().optional().default(""),
  lastname: z.string().optional().default(""),
  email: z.string().optional().default(""),
  phone: z.string().nullable().optional(),
  photo: z.string().url().nullable().optional(),
  role: UserRoleSchema.optional(),
});

export type UserRole = z.infer<typeof UserRoleSchema>;
export type User = z.infer<typeof UserSchema>;

type UserNameParts = Pick<User, "firstname" | "lastname" | "email">;

/** Initiales pour l'avatar (1ʳᵉ lettre du prénom + 1ʳᵉ lettre du nom). */
export function getInitials(user: UserNameParts): string {
  const a = user.firstname?.[0] ?? "";
  const b = user.lastname?.[0] ?? "";
  const out = (a + b).toUpperCase();
  if (out) return out;
  return user.email?.[0]?.toUpperCase() ?? "?";
}

/** Nom complet (concaténation firstname + lastname, fallback email). */
export function getFullName(user: UserNameParts): string {
  const parts = [user.firstname, user.lastname].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : user.email;
}

/** Indique si le profil est incomplet (nom ou prénom manquant). */
export function isProfileIncomplete(user: User): boolean {
  return !user.firstname || !user.lastname;
}
