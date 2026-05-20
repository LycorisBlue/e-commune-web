import {
  Bell,
  Camera,
  History,
  LogOut,
  Settings,
  Shield,
  User,
  type LucideIcon,
} from "lucide-react";
import { redirect } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { getSession } from "@/lib/auth/session";
import { getFullName, getInitials } from "@/lib/models/user";
import { ROUTES } from "@/lib/routes";

interface NavItem {
  label: string;
  icon: LucideIcon;
  active?: boolean;
}

const SECTIONS: NavItem[] = [
  { label: "Profil", icon: User, active: true },
  { label: "Sécurité", icon: Shield },
  { label: "Notifications", icon: Bell },
  { label: "Préférences", icon: Settings },
  { label: "Sessions actives", icon: History },
];

const ROLE_LABEL: Record<string, string> = {
  maire: "Maire",
  dgs: "Directeur Général des Services",
  regisseur: "Régisseur Municipal",
  agent_collecteur: "Agent collecteur",
  contribuable: "Contribuable",
};

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect(ROUTES.login);
  const user = session.user;
  const fullName = getFullName(user) || "—";
  const initials = getInitials(user);
  const roleLabel = user.role ? ROLE_LABEL[user.role] ?? user.role : "—";

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Mon compte
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Informations personnelles (lecture seule)
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <nav aria-label="Sections du compte">
          <Card className="gap-0 p-2 py-2">
            <ul className="flex flex-col">
              {SECTIONS.map((s) => {
                const Icon = s.icon;
                return (
                  <li key={s.label}>
                    <button
                      type="button"
                      aria-current={s.active ? "page" : undefined}
                      disabled={!s.active}
                      className={`flex w-full items-center gap-3 rounded-sm px-3 py-2 text-sm transition-colors ${
                        s.active
                          ? "bg-primary/10 font-semibold text-primary"
                          : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted-foreground"
                      }`}
                    >
                      <Icon
                        aria-hidden="true"
                        className={`size-[15px] ${s.active ? "text-primary" : ""}`}
                      />
                      {s.label}
                    </button>
                  </li>
                );
              })}
              <li>
                <Separator className="my-2" />
              </li>
              <li>
                <form action="/api/auth/logout" method="post">
                  <button
                    type="submit"
                    className="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
                  >
                    <LogOut aria-hidden="true" className="size-[15px]" />
                    Se déconnecter
                  </button>
                </form>
              </li>
            </ul>
          </Card>
        </nav>

        <Card className="gap-6 p-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <span
                aria-hidden="true"
                className="inline-flex size-20 items-center justify-center rounded-full bg-primary text-2xl font-semibold text-primary-foreground"
              >
                {initials}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="absolute -bottom-1 -right-1 size-[30px] rounded-full bg-card opacity-40"
                aria-label="Changer la photo (bientôt)"
                disabled
              >
                <Camera aria-hidden="true" className="size-3.5" />
              </Button>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                {fullName}
              </h2>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                {roleLabel} · Mairie de Séguéla
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge
                  variant="outline"
                  className="border-primary/30 bg-primary/10 text-primary"
                >
                  Compte actif
                </Badge>
              </div>
            </div>
          </div>

          <CardContent className="grid grid-cols-1 gap-4 px-0 sm:grid-cols-2">
            <div>
              <Label htmlFor="acc-name" className="mb-2 text-xs">
                Nom complet
              </Label>
              <Input
                id="acc-name"
                defaultValue={fullName}
                disabled
                className="bg-muted text-muted-foreground"
              />
            </div>
            <div>
              <Label htmlFor="acc-email" className="mb-2 text-xs">
                Email
              </Label>
              <Input
                id="acc-email"
                type="email"
                defaultValue={user.email ?? ""}
                disabled
                className="bg-muted text-muted-foreground"
              />
            </div>
            <div>
              <Label htmlFor="acc-fn" className="mb-2 text-xs">
                Fonction
              </Label>
              <Input
                id="acc-fn"
                defaultValue={roleLabel}
                disabled
                className="bg-muted text-muted-foreground"
              />
            </div>
            <div>
              <Label htmlFor="acc-id" className="mb-2 text-xs">
                Identifiant
              </Label>
              <Input
                id="acc-id"
                defaultValue={user.id}
                disabled
                className="bg-muted font-mono text-[11px] text-muted-foreground"
              />
            </div>
          </CardContent>

          <p className="rounded-sm border border-primary/15 bg-primary/5 p-3 text-xs text-primary">
            L&apos;édition du profil et le changement de mot de passe seront
            disponibles dans une prochaine version.
          </p>
        </Card>
      </div>
    </div>
  );
}
