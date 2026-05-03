# 🚀 Next.js Template — Dashboard

Template d'application Next.js 16 + React 19 + Tailwind v4 + shadcn/ui (style **radix-nova**, base **neutral**) pour démarrer rapidement un dashboard interne. Inspiré du template Flutter ZEET et du dashboard `internal-irixflow`.

---

## ✨ Ce que le template fournit

- ✅ **Shell dashboard** : sidebar groupée (`<Sidebar collapsible="icon">`) + header sticky (`SidebarTrigger` + `ThemeToggle` + `UserMenu`) + layout responsive (`<Sheet>` drawer en mobile)
- ✅ **Auth en cookies HttpOnly purs** (zero token côté JS) avec BFF proxy `/api/proxy/[...path]` qui injecte automatiquement `Authorization: Bearer <token>` depuis le cookie
- ✅ **Couche réseau complète** : `apiServer` (server-only, RSC + Server Actions + Route Handlers), `apiBrowser` (Client Components via le proxy), `ApiException` typée, logger debug-only
- ✅ **Server Actions** câblées (`loginAction`, `logoutAction`) avec `useActionState`
- ✅ **Modèles Zod** (`UserSchema` + helpers `getInitials`, `getFullName`)
- ✅ **Cache** : `cached(...)` + `invalidate(tag)` au-dessus de `unstable_cache` / `revalidateTag` (compat Next 16)
- ✅ **Thème Light/Dark** persisté via `next-themes`, tokens shadcn (sidebar, chart, destructive, ...)
- ✅ **Toasts** : `notify.success/error/info/warning` (wrapper sonner)
- ✅ **14 primitives shadcn** : button, sidebar, avatar, dropdown-menu, separator, tooltip, sheet, sonner, spinner, skeleton, input, label, card, breadcrumb
- ✅ **Workflow multi-agent Claude Code** (Explore → Plan → User validation → Code → Test → AI_LOG)
- ✅ **Skills** `screen-ux-blueprint` (pensée UI) + `next-screen-design` (design system) — customisables par projet
- ✅ **Documentation projet** structurée (`docs/PRD.md`, `docs/TASKS.md`, `docs/BUGS.md`, `docs/AI_LOG.md`)

---

## 📁 Structure du projet

```
template-next/
├── app/
│   ├── layout.tsx                       # ThemeProvider + TooltipProvider + Toaster
│   ├── page.tsx                         # redirect /dashboard ou /login
│   ├── globals.css                      # tokens shadcn (light + dark)
│   ├── (auth)/
│   │   ├── layout.tsx                   # garde inversée + footer
│   │   └── login/
│   │       ├── page.tsx                 # Server Component
│   │       └── login-form.tsx           # 'use client' — useActionState
│   ├── (dashboard)/
│   │   ├── layout.tsx                   # SidebarProvider + AppSidebar + AppHeader + SidebarInset
│   │   └── dashboard/page.tsx           # KPI grid placeholder
│   └── api/
│       ├── auth/refresh/route.ts
│       └── proxy/[...path]/route.ts     # BFF authentifié
├── proxy.ts                              # garde de session (Next 16 — ex middleware.ts)
├── components/
│   ├── ui/                              # shadcn primitives
│   ├── layout/{app-sidebar,sidebar-nav,nav-config,app-header,user-menu,theme-toggle}.tsx
│   └── providers/theme-provider.tsx
├── hooks/use-mobile.ts
├── lib/
│   ├── utils.ts
│   ├── routes.ts
│   ├── dev-flags.ts
│   ├── toast.ts
│   ├── api/{client,browser-client,endpoints,exceptions,logger}.ts
│   ├── auth/{tokens,session,refresh,actions}.ts
│   ├── services/auth.ts
│   ├── models/user.ts
│   └── cache/{server,client}.ts
├── docs/{PRD,TASKS,BUGS,AI_LOG}.md
└── .claude/
    ├── agents/feature-{dev,explore,plan,code,test}.md
    ├── skills/{screen-ux-blueprint,next-screen-design}/SKILL.md
    └── settings.json
```

---

## 🚀 Démarrage rapide

```bash
# Installer les dépendances
pnpm install

# Définir l'URL backend
echo "API_BASE_URL=http://localhost:8000/v1" > .env.local

# Lancer le dev server
pnpm dev

# Build production
pnpm build && pnpm start

# Sanity build (utilisé par feature-test)
pnpm lint && pnpm tsc --noEmit && pnpm build
```

Ouvrir [http://localhost:3000](http://localhost:3000) — vous serez redirigé vers `/login`.

---

## 🏗️ Guide de développement

### 1. Créer une nouvelle page

Toutes les pages vivent dans `app/`. Par défaut, **Server Component** — le `'use client'` ne s'active que si on a vraiment besoin de state, effects, ou d'événements.

#### Exemple : page de liste protégée

```tsx
// app/(dashboard)/users/page.tsx (Server Component)
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { apiServer } from "@/lib/api/client";
import { UserSchema } from "@/lib/models/user";

export default async function UsersPage() {
  const response = await apiServer.get<unknown[]>("/users");
  const users = response.data.map((u) => UserSchema.parse(u));

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Utilisateurs</h1>

      {users.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Aucun utilisateur</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Invitez votre premier collaborateur.
          </CardContent>
        </Card>
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {users.map((u) => (
            <li key={u.id} className="px-4 py-3 text-sm">
              {u.firstname} {u.lastname} — {u.email}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
```

Ajouter aussi :
- `app/(dashboard)/users/loading.tsx` — skeletons (pendant que la page se fetch)
- `app/(dashboard)/users/error.tsx` (`'use client'`) — UI de retry

### 2. Ajouter une entrée dans la sidebar

```ts
// components/layout/nav-config.ts
import { LayoutDashboardIcon, UsersIcon } from "lucide-react";

export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Vue d'ensemble",
    items: [
      { label: "Tableau de bord", href: "/dashboard", icon: LayoutDashboardIcon },
    ],
  },
  {
    label: "Plateforme",
    items: [
      { label: "Utilisateurs", href: "/users", icon: UsersIcon },
    ],
  },
];
```

### 3. Couche réseau

| Fichier | Rôle |
|---|---|
| `lib/api/endpoints.ts` | URLs + endpoints groupés par domaine (un `const` par domaine) |
| `lib/api/client.ts` | `apiServer` — server-only, lit le cookie `app_access` automatiquement |
| `lib/api/browser-client.ts` | `apiBrowser` — passe par `/api/proxy/*` (BFF) |
| `lib/api/exceptions.ts` | `ApiException` typée (`isUnauthorized`, `isValidation`, ...) |
| `lib/api/logger.ts` | Logger HTTP debug-only |
| `app/api/proxy/[...path]/route.ts` | BFF qui injecte `Authorization` depuis le cookie + retry refresh sur 401 |

#### Ajouter un endpoint

```ts
// lib/api/endpoints.ts
export const USERS_ENDPOINTS = {
  list: "/users",
  details: (id: string) => `/users/${id}`,
  create: "/users",
  update: (id: string) => `/users/${id}`,
} as const;
```

#### Créer un service au-dessus de `apiServer`

```ts
// lib/services/users.ts
import "server-only";

import { apiServer } from "@/lib/api/client";
import { USERS_ENDPOINTS } from "@/lib/api/endpoints";
import { UserSchema, type User } from "@/lib/models/user";

export const usersService = {
  async list(): Promise<User[]> {
    const response = await apiServer.get<unknown[]>(USERS_ENDPOINTS.list);
    return response.data.map((u) => UserSchema.parse(u));
  },

  async details(id: string): Promise<User> {
    const response = await apiServer.get<unknown>(USERS_ENDPOINTS.details(id));
    return UserSchema.parse(response.data);
  },
};
```

#### Gérer les erreurs

```tsx
import { ApiException } from "@/lib/api/exceptions";

try {
  const user = await authService.me();
} catch (err) {
  if (err instanceof ApiException) {
    if (err.isUnauthorized) redirect(ROUTES.login);
    if (err.isValidation) console.error(err.errors); // Record<string, string[]>
    return { error: err.message };
  }
  throw err;
}
```

### 4. Server Actions (mutations + redirects)

```ts
// lib/users/actions.ts
"use server";

import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/routes";
import { ApiException } from "@/lib/api/exceptions";
import { invalidate } from "@/lib/cache/server";
import { usersService } from "@/lib/services/users";

export interface CreateUserState {
  error: string | null;
  fieldErrors: Record<string, string[]> | null;
}

export const createUserInitialState: CreateUserState = {
  error: null,
  fieldErrors: null,
};

export async function createUserAction(
  _prev: CreateUserState,
  formData: FormData,
): Promise<CreateUserState> {
  const email = String(formData.get("email") ?? "");
  const firstname = String(formData.get("firstname") ?? "");

  try {
    await usersService.create({ email, firstname });
    invalidate("users_list");
  } catch (err) {
    if (err instanceof ApiException) {
      return { error: err.message, fieldErrors: err.errors };
    }
    throw err;
  }

  redirect(ROUTES.dashboard);
}
```

### 5. Cache

#### Côté server (réponses API)

```ts
import { cached, invalidate } from "@/lib/cache/server";

export const getUsersCached = cached(
  () => usersService.list(),
  { key: ["users", "list"], tags: ["users_list"], ttl: 300 },
);

// Après une mutation :
invalidate("users_list");
```

#### Côté client (préférences UI non-sensibles)

```ts
"use client";
import { clientCache } from "@/lib/cache/client";

clientCache.setString("prefs_density", "compact");
const density = clientCache.getString("prefs_density"); // "compact" | null

// Avec TTL :
clientCache.setWithTtl("draft_user_form", { firstname: "Jean" }, 60 * 60 * 1000);
```

⚠️ Ne jamais stocker de tokens ou de données sensibles ici.

### 6. Auth

| Fichier | Rôle |
|---|---|
| `lib/auth/tokens.ts` | `getAccessToken/setTokens/clearTokens` — cookies HttpOnly distincts (`app_access` + `app_refresh`) |
| `lib/auth/session.ts` | `getSession/setSession/clearSession` — snapshot user (cookie `app_session`) |
| `lib/auth/refresh.ts` | Refresh server-only sérialisé (un seul refresh en parallèle) |
| `lib/auth/actions.ts` | `loginAction`, `logoutAction` (Server Actions) |
| `proxy.ts` | Garde de session sur `(dashboard)` — vérifie juste la présence du cookie. Next 16 a renommé middleware → proxy (même API). |

Le pattern garantit qu'**aucun token n'est jamais exposé au JS du navigateur**. Tous les appels authentifiés depuis Client Components passent par `/api/proxy/*` qui ré-émet la requête côté serveur en injectant le bearer.

### 7. Modèles (Zod)

```ts
// lib/models/order.ts
import { z } from "zod";

export const OrderSchema = z.object({
  id: z.string(),
  total: z.number(),
  status: z.enum(["pending", "paid", "shipped", "cancelled"]),
});

export type Order = z.infer<typeof OrderSchema>;
```

Les services utilisent `OrderSchema.parse(data)` pour garantir la conformité au runtime.

### 8. Toasts

```tsx
"use client";
import { notify } from "@/lib/toast";

notify.success("Utilisateur créé");
notify.error("Échec de la mise à jour");
notify.info("Nouvelle version disponible");
notify.warning("Attention : action irréversible");
```

---

## 📦 Dépendances incluses

| Package | Usage |
|---|---|
| `next` 16 | Framework |
| `react` 19 | UI |
| `tailwindcss` 4 | Styling |
| `next-themes` | Light / Dark |
| `zod` | Schémas + types |
| `lucide-react` | Icônes |
| `sonner` | Toasts |
| `class-variance-authority`, `clsx`, `tailwind-merge` | shadcn deps |

shadcn primitives installées : button, sidebar, avatar, dropdown-menu, separator, tooltip, sheet, sonner, spinner, skeleton, input, label, card, breadcrumb.

Pour ajouter d'autres primitives : `pnpm dlx shadcn@latest add <component>`.

---

## 🤖 Workflow multi-agent Claude Code

### Architecture

```
Utilisateur
    │
    │ "ajoute la liste des utilisateurs"
    ▼
┌─────────────────────────────────────────┐
│  feature-dev (orchestrateur)             │
│                                          │
│   1. ─► feature-explore                  │  ← lit le code, dossier de contexte
│   2. ─► feature-plan                     │  ← plan fichier-par-fichier + UI Blueprint
│   3. ⏸  Validation utilisateur          │  ← STOP, attend "yes" / ajustements
│   4. ─► feature-code                     │  ← implémente
│   5. ─► feature-test                     │  ← pnpm lint && tsc && build
│   6. Append docs/AI_LOG.md               │
│   7. Résumé final                        │
└─────────────────────────────────────────┘
```

### Les 5 agents

| Agent | Rôle | Tools |
|---|---|---|
| **`feature-dev`** | Orchestrateur — coordonne en séquence stricte | `Agent`, `Read`, `Bash` |
| **`feature-explore`** | Lecture-seule — dossier de contexte | `Read`, `Grep`, `Glob`, `Bash` |
| **`feature-plan`** | Lecture-seule — plan + Blueprint UI | `Read`, `Grep`, `Glob` |
| **`feature-code`** | Implémentation | `Read`, `Edit`, `Write`, `Bash`, `Grep`, `Glob` |
| **`feature-test`** | Validation `pnpm lint`/`tsc`/`build` | `Read`, `Bash`, `Grep`, `Glob` |

### Comment l'utiliser

Dans Claude Code (CLI ou IDE), demande simplement :

```
ajoute la page de liste des utilisateurs avec recherche et filtre par rôle
```

Claude détecte que c'est une demande de feature et délègue à `feature-dev` (description matchée). L'orchestrateur :

1. Lance `feature-explore` automatiquement
2. Lance `feature-plan` avec le dossier d'exploration (et lit les 2 skills si UI)
3. **Te présente le plan et attend ton validation** — `yes`, ou ajustements (boucle sur Plan)
4. Une fois validé, lance `feature-code` puis `feature-test`
5. Append à `docs/AI_LOG.md`
6. Te livre un résumé final

### Skills consultées avant tout travail UI

| Skill | Réponse à |
|---|---|
| **`screen-ux-blueprint`** | **QUOI** afficher, **OÙ** le placer, **COMMENT** le rendre accessible (Blueprint en 7 sections) |
| **`next-screen-design`** | **AVEC QUELLES RÈGLES** (Flat Design, primitives `notify`/`ROUTES`/`apiServer`/`apiBrowser`, Server vs Client, anti-patterns) |

> **Customisation par projet** : édite ces deux fichiers au début de chaque nouveau projet pour adapter direction artistique, cible utilisateur, density, contraintes a11y métier. Les agents s'aligneront automatiquement.

### Quand NE PAS l'utiliser

L'orchestrateur refuse explicitement :
- Bug fix d'une ligne
- Refactor sans nouvelle surface fonctionnelle
- Mise à jour de doc seule

Pour ces cas, écris simplement la demande à Claude sans passer par `feature-dev`.

---

## 📚 Documentation projet (`docs/`)

| Fichier | Rôle |
|---|---|
| `docs/PRD.md` | Template PRD — dupliquer en `PRD-<feature>.md` pour chaque feature majeure |
| `docs/TASKS.md` | Backlog vivant (todo / in_progress / done / blocked / cancelled) |
| `docs/BUGS.md` | Log de bugs (open / investigating / fixed / wont_fix) |
| `docs/AI_LOG.md` | Journal des actions IA — auto-alimenté par `feature-dev` |

Convention de référencement croisé : PRD ↔ TASKS, TASKS ↔ AI_LOG, BUGS ↔ AI_LOG.

---

## 🎨 Personnalisation

À adapter au début de chaque nouveau projet forké :

1. **`components.json`** — style, baseColor (déjà `radix-nova` / `neutral` par défaut)
2. **`app/globals.css`** — tokens si tu veux un branding différent
3. **`components/layout/nav-config.ts`** — sections de la sidebar
4. **`components/layout/app-sidebar.tsx`** — logo + nom de la console
5. **`app/layout.tsx`** — `metadata` (title, description)
6. **`.claude/skills/next-screen-design/SKILL.md`** — section `<!-- PROJECT -->` (direction artistique, density, audience)
7. **`.env.local`** — `API_BASE_URL` + autres variables
