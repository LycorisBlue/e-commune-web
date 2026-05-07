import { LayoutGridIcon } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground mb-1">
          <LayoutGridIcon className="size-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">E-Commune</h1>
        <p className="text-sm text-muted-foreground">Mairie de Séguéla</p>
      </div>

      <Card className="w-full">
        <CardHeader>
          <CardTitle>Connexion</CardTitle>
          <CardDescription>
            Connectez-vous avec vos identifiants pour accéder à la console.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Mot de passe oublié ? Contactez l&apos;administrateur système.
      </p>
    </div>
  );
}
