"use client";

import { useActionState, useRef, useState } from "react";
import {
  Camera,
  Check,
  Eye,
  EyeOff,
  History,
  Loader2,
  LogOut,
  Shield,
  User,
} from "lucide-react";

import {
  changePasswordAction,
  updateProfileAction,
} from "@/app/actions/account-actions";
import { logoutAction } from "@/lib/auth/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { notify } from "@/lib/toast";
import { getFullName, getInitials, type User as AppUser } from "@/lib/models/user";

const ROLE_LABEL: Record<string, string> = {
  maire: "Maire",
  dgs: "Directeur Général des Services",
  regisseur: "Régisseur Municipal",
  agent_collecteur: "Agent collecteur",
  contribuable: "Contribuable",
};

type Section = "profil" | "securite";

interface Props {
  user: AppUser;
}

const INIT_STATE = { success: false, message: "" };

export function AccountClient({ user }: Props) {
  const [section, setSection] = useState<Section>("profil");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const fullName = getFullName(user) || "—";
  const initials = getInitials(user);
  const roleLabel = user.role ? ROLE_LABEL[user.role] ?? user.role : "—";

  const [profileState, profileAction, profilePending] = useActionState(
    async (prev: typeof INIT_STATE, fd: FormData) => {
      const r = await updateProfileAction(prev, fd);
      if (r.success) notify.success("Profil mis à jour");
      else notify.error("Erreur", r.message);
      return r;
    },
    INIT_STATE,
  );

  const [pwdState, pwdAction, pwdPending] = useActionState(
    async (prev: typeof INIT_STATE, fd: FormData) => {
      const r = await changePasswordAction(prev, fd);
      if (r.success) notify.success("Mot de passe modifié");
      else notify.error("Erreur", r.message);
      return r;
    },
    INIT_STATE,
  );

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
    notify.info("Photo sélectionnée", "La mise à jour de la photo sera disponible prochainement.");
  };

  const navItems: { id: Section; label: string; Icon: typeof User }[] = [
    { id: "profil", label: "Profil", Icon: User },
    { id: "securite", label: "Sécurité", Icon: Shield },
  ];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Mon compte
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gérez votre profil et votre sécurité
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        {/* Sidebar navigation */}
        <nav aria-label="Sections du compte">
          <Card className="gap-0 p-2 py-2">
            <ul className="flex flex-col">
              {navItems.map(({ id, label, Icon }) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => setSection(id)}
                    aria-current={section === id ? "page" : undefined}
                    className={`flex w-full items-center gap-3 rounded-sm px-3 py-2 text-sm transition-colors ${
                      section === id
                        ? "bg-primary/10 font-semibold text-primary"
                        : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon
                      aria-hidden="true"
                      className={`size-[15px] ${section === id ? "text-primary" : ""}`}
                    />
                    {label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => setSection("securite")}
                  aria-current={section === "securite" ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-sm px-3 py-2 text-sm transition-colors ${
                    section === "securite"
                      ? "bg-primary/10 font-semibold text-primary"
                      : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                  } hidden`}
                />
              </li>
              <li>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-sm font-medium text-muted-foreground opacity-40 cursor-not-allowed"
                  disabled
                >
                  <History aria-hidden="true" className="size-[15px]" />
                  Sessions actives
                </button>
              </li>
              <li>
                <Separator className="my-2" />
              </li>
              <li>
                <form action={logoutAction}>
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

        {/* Main content */}
        {section === "profil" ? (
          <Card className="gap-6 p-6">
            {/* Avatar */}
            <div className="flex items-center gap-5">
              <div className="relative">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Photo de profil"
                    className="size-20 rounded-full object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-flex size-20 items-center justify-center rounded-full bg-primary text-2xl font-semibold text-primary-foreground"
                  >
                    {initials}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="absolute -bottom-1 -right-1 flex size-[30px] items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-foreground"
                  aria-label="Changer la photo"
                >
                  <Camera aria-hidden="true" className="size-3.5" />
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={onFileChange}
                />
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

            <Separator />

            {/* Profile form */}
            <form action={profileAction} className="flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-foreground">
                Informations personnelles
              </h3>
              <CardContent className="grid grid-cols-1 gap-4 px-0 sm:grid-cols-2">
                <div>
                  <Label htmlFor="acc-nom" className="mb-2 text-xs">
                    Nom <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="acc-nom"
                    name="nom"
                    required
                    defaultValue={user.lastname ?? ""}
                  />
                </div>
                <div>
                  <Label htmlFor="acc-prenom" className="mb-2 text-xs">
                    Prénom
                  </Label>
                  <Input
                    id="acc-prenom"
                    name="prenom"
                    defaultValue={user.firstname ?? ""}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="acc-email" className="mb-2 text-xs">
                    Email <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="acc-email"
                    name="email"
                    type="email"
                    required
                    defaultValue={user.email ?? ""}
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
                    Identifiant interne
                  </Label>
                  <Input
                    id="acc-id"
                    defaultValue={user.id}
                    disabled
                    className="bg-muted font-mono text-[11px] text-muted-foreground"
                  />
                </div>
              </CardContent>

              {profileState.message && !profileState.success ? (
                <p className="rounded-sm border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {profileState.message}
                </p>
              ) : null}

              <div className="flex justify-end">
                <Button type="submit" disabled={profilePending} className="gap-1.5">
                  {profilePending ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Check className="size-3.5" />
                  )}
                  {profilePending ? "Enregistrement…" : "Enregistrer les modifications"}
                </Button>
              </div>
            </form>
          </Card>
        ) : (
          <Card className="gap-6 p-6">
            <h3 className="text-sm font-semibold text-foreground">
              Changer le mot de passe
            </h3>

            <form action={pwdAction} className="flex max-w-md flex-col gap-4">
              <div>
                <Label htmlFor="acc-pwd-cur" className="mb-2 text-xs">
                  Mot de passe actuel <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="acc-pwd-cur"
                    name="current_password"
                    type={showCurrent ? "text" : "password"}
                    required
                    className="pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((p) => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showCurrent ? "Masquer" : "Afficher"}
                  >
                    {showCurrent ? (
                      <EyeOff className="size-3.5" />
                    ) : (
                      <Eye className="size-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <Label htmlFor="acc-pwd-new" className="mb-2 text-xs">
                  Nouveau mot de passe <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="acc-pwd-new"
                    name="new_password"
                    type={showNew ? "text" : "password"}
                    required
                    minLength={6}
                    className="pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((p) => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showNew ? "Masquer" : "Afficher"}
                  >
                    {showNew ? (
                      <EyeOff className="size-3.5" />
                    ) : (
                      <Eye className="size-3.5" />
                    )}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Minimum 6 caractères
                </p>
              </div>

              <div>
                <Label htmlFor="acc-pwd-conf" className="mb-2 text-xs">
                  Confirmer le mot de passe <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="acc-pwd-conf"
                    name="confirm_password"
                    type={showConfirm ? "text" : "password"}
                    required
                    className="pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((p) => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showConfirm ? "Masquer" : "Afficher"}
                  >
                    {showConfirm ? (
                      <EyeOff className="size-3.5" />
                    ) : (
                      <Eye className="size-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {pwdState.message ? (
                <p
                  className={`rounded-sm border px-3 py-2 text-xs ${
                    pwdState.success
                      ? "border-success/30 bg-success/10 text-success"
                      : "border-destructive/30 bg-destructive/10 text-destructive"
                  }`}
                >
                  {pwdState.message}
                </p>
              ) : null}

              <div className="flex justify-end">
                <Button type="submit" disabled={pwdPending} className="gap-1.5">
                  {pwdPending ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Shield className="size-3.5" />
                  )}
                  {pwdPending ? "Modification…" : "Modifier le mot de passe"}
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </div>
  );
}
