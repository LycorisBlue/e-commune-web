"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Check, Lock, Mail, Shield } from "lucide-react";

import { loginAction, type LoginFormState } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";

const initialState: LoginFormState = { error: null, fieldErrors: null };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      disabled={pending}
      className="h-[42px] w-full text-sm font-medium"
    >
      {pending ? (
        <>
          <Spinner className="size-4" />
          Connexion…
        </>
      ) : (
        "Se connecter"
      )}
    </Button>
  );
}

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initialState);

  const emailErrors = state.fieldErrors?.email;
  const passwordErrors = state.fieldErrors?.password;

  return (
    <div className="grid min-h-svh grid-cols-1 lg:grid-cols-2">
      <aside
        aria-hidden="true"
        className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-between"
        style={{ padding: 48 }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(0deg, transparent 39px, #fff 40px), linear-gradient(90deg, transparent 39px, #fff 40px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative flex items-center gap-3">
          <div
            className="flex size-10 items-center justify-center rounded-md border border-white/25 bg-white/15 text-lg font-bold"
          >
            E
          </div>
          <div className="leading-tight">
            <div className="font-display text-[17px] font-semibold tracking-tight">
              E-Commune
            </div>
            <div className="text-xs opacity-75">Mairie de Séguéla</div>
          </div>
        </div>

        <div className="relative max-w-[460px]">
          <div className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] opacity-70">
            Plateforme municipale
          </div>
          <h1 className="m-0 mb-4 text-[40px] font-bold leading-[1.1] tracking-tight">
            Sécuriser les recettes, restaurer la confiance.
          </h1>
          <p className="m-0 text-[15px] leading-relaxed opacity-85">
            Collecte, traçabilité et pilotage des taxes municipales — du marché
            de Séguéla au bureau du Régisseur, en temps réel.
          </p>

          <div className="mt-10 flex gap-8">
            {[
              { v: "312", l: "Contribuables" },
              { v: "8", l: "Agents actifs" },
              { v: "67 %", l: "Recouvrement" },
            ].map((s) => (
              <div key={s.l}>
                <div className="font-display text-[28px] font-semibold tracking-tight tabular-nums">
                  {s.v}
                </div>
                <div className="mt-0.5 text-xs opacity-70">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative text-[11px] opacity-65">
          v1.0 MVP · Mai 2026 · AMOAMAN × Mairie de Séguéla
        </div>
      </aside>

      <main
        className="flex items-center justify-center bg-card"
        style={{ padding: 48 }}
      >
        <div className="w-full max-w-[380px]">
          <div className="mb-2 flex items-center gap-2 lg:hidden">
            <div className="flex size-9 items-center justify-center rounded-md bg-primary text-base font-bold text-primary-foreground">
              E
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold tracking-tight">E-Commune</div>
              <div className="text-xs text-muted-foreground">
                Mairie de Séguéla
              </div>
            </div>
          </div>

          <h2 className="m-0 mb-1.5 text-2xl font-semibold text-foreground">
            Connexion
          </h2>
          <p className="m-0 mb-8 text-sm text-muted-foreground">
            Accédez à l&apos;espace de gestion E-Commune.
          </p>

          {state.error ? (
            <div
              role="alert"
              className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {state.error}
            </div>
          ) : null}

          <form action={formAction} noValidate className="space-y-4">
            <div>
              <Label htmlFor="email" className="mb-2 text-xs">
                Adresse email
              </Label>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-[15px] -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  defaultValue="d.ouattara@seguela.gouv.ci"
                  aria-invalid={emailErrors ? "true" : undefined}
                  aria-describedby={emailErrors ? "email-error" : undefined}
                  className="h-9 pl-9 text-sm"
                />
              </div>
              {emailErrors ? (
                <p id="email-error" className="mt-1.5 text-xs text-destructive">
                  {emailErrors[0]}
                </p>
              ) : null}
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <Label htmlFor="password" className="text-xs">
                  Mot de passe
                </Label>
                <a
                  href="#"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Mot de passe oublié ?
                </a>
              </div>
              <div className="relative">
                <Lock
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-[15px] -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  aria-invalid={passwordErrors ? "true" : undefined}
                  aria-describedby={
                    passwordErrors ? "password-error" : undefined
                  }
                  className="h-9 pl-9 text-sm"
                />
              </div>
              {passwordErrors ? (
                <p
                  id="password-error"
                  className="mt-1.5 text-xs text-destructive"
                >
                  {passwordErrors[0]}
                </p>
              ) : null}
            </div>

            <label
              htmlFor="remember"
              className="flex cursor-pointer items-center gap-2 py-2 text-[13px] text-muted-foreground"
            >
              <span className="relative inline-flex">
                <input
                  id="remember"
                  name="remember"
                  type="checkbox"
                  defaultChecked
                  className="peer size-4 shrink-0 cursor-pointer appearance-none rounded-[3px] border-[1.5px] border-primary bg-transparent checked:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                />
                <Check
                  aria-hidden="true"
                  strokeWidth={3.5}
                  className="pointer-events-none absolute inset-0 m-auto size-[11px] text-white opacity-0 peer-checked:opacity-100"
                />
              </span>
              Garder cette session ouverte
            </label>

            <SubmitButton />
          </form>

          <div className="mt-8 flex gap-2.5 rounded-sm border border-primary/20 bg-primary/5 p-3">
            <Shield
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
            <div className="text-xs leading-relaxed text-primary">
              <strong>Connexion sécurisée.</strong> Vos identifiants sont
              chiffrés. Aucun token n&apos;est exposé au navigateur (cookies
              HttpOnly).
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
