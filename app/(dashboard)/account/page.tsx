import { UserIcon, MailIcon, ShieldIcon, CalendarIcon } from "lucide-react";

import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/routes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getFullName, getInitials } from "@/lib/models/user";
import { Separator } from "@/components/ui/separator";

const ROLE_LABELS: Record<string, string> = {
  maire: "Maire",
  dgs: "Directeur Général des Services",
  regisseur: "Régisseur / Receveur Municipal",
  agent_collecteur: "Agent Collecteur",
  contribuable: "Contribuable",
};

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect(ROUTES.login);

  const { user } = session;
  const fullName = getFullName(user);
  const initials = getInitials(user);
  const roleLabel = user.role ? (ROLE_LABELS[user.role] ?? user.role) : "—";

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Mon compte</h1>
        <p className="text-sm text-muted-foreground">
          Informations relatives à votre profil et à vos accès.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Profil</CardTitle>
            <CardDescription>Vos informations personnelles.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <Avatar className="size-16">
                <AvatarFallback className="text-xl bg-primary/10 text-primary font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-lg font-semibold">{fullName || "—"}</p>
                <p className="text-sm text-muted-foreground">{user.email || "—"}</p>
              </div>
            </div>
            <Separator />
            <dl className="grid gap-4 text-sm">
              <div className="flex items-center gap-3">
                <div className="flex size-8 items-center justify-center rounded-full bg-muted">
                  <UserIcon className="size-4 text-muted-foreground" />
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Nom complet</dt>
                  <dd className="font-medium">{user.firstname || "—"} {user.lastname || ""}</dd>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex size-8 items-center justify-center rounded-full bg-muted">
                  <MailIcon className="size-4 text-muted-foreground" />
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Email / IUC</dt>
                  <dd className="font-medium">{user.email || "—"}</dd>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex size-8 items-center justify-center rounded-full bg-muted">
                  <CalendarIcon className="size-4 text-muted-foreground" />
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Dernière connexion</dt>
                  <dd className="font-medium">Session active</dd>
                </div>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Rôle & Accès</CardTitle>
            <CardDescription>Vos permissions dans le système E-Commune.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-full bg-muted">
                  <ShieldIcon className="size-4 text-muted-foreground" />
                </div>
                <span className="text-sm">Rôle attribué</span>
              </div>
              <Badge variant="secondary" className="text-xs">{roleLabel}</Badge>
            </div>
            <Separator />
            <p className="text-xs text-muted-foreground leading-relaxed">
              Votre rôle détermine les pages et fonctionnalités accessibles dans le back-office.
              Pour toute demande de modification de rôle, contactez l&apos;administrateur système.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
