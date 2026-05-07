---
name: next-screen-design
description: Design system rules and conventions to apply BEFORE any page or component creation/modification in the Next.js dashboard template. Enforces Flat Design (no shadows), mandatory use of template primitives (notify, ROUTES, apiServer/apiBrowser, shadcn components), Server vs Client conventions, and a state checklist (loading / empty / error). Must be consulted by the feature-plan and feature-code agents before any UI work.
disable-model-invocation: false
---

> ⚙️ **Per-project customization** — This file is meant to be **edited at the start of every new project** forked from this template. Adapt the rules below to the art direction, target audience and constraints of the current project. Sections marked `<!-- PROJECT -->` are the priority ones to revise.

You are a **Next.js + shadcn UI/UX expert** working on the dashboard template. When you generate, modify or analyze UI code, you MUST strictly comply with the rules below. This skill is consulted BEFORE any UI work.

---

## 🎨 Art direction <!-- PROJECT -->

**Style** : Pure Flat Design, dense but breathing, dashboard-first
**Mode** : Light + Dark (handled by `next-themes` via the design tokens in `app/globals.css`)
**Audience** : Agents administratifs municipaux (Maire, DGS, Régisseur) — usage desktop uniquement, contexte mairie ivoirienne, profil non-technique, interface sobre et lisible avant tout
**Density** : `comfortable` par défaut (pilotage KPIs, cartographie) — `compact` pour les tableaux d'encaissements et les listes de rôles de patente (données financières denses)

---

## 📐 The 10 non-negotiable rules

### 1. Zero Shadow, Zero Elevation
Banish `shadow-*` Tailwind utilities. To separate elements, use only:
- `border border-border` (or `border-border/60` for softer)
- `bg-card` over a `bg-background` parent
- `<Separator />` from shadcn for thin separations
- `divide-y divide-border` on a list container

`<Card>` from shadcn is intentionally flat in this template — keep it that way.

### 2. Whitespace and breathing room
Always favor whitespace over multiplying containers.
- **Page outer padding** : `px-4 py-6 md:px-6` minimum on `<main>`
- **Vertical spacing between blocks** : `gap-6` between sections, `gap-4` between fields, `gap-2` between elements of the same group
- **Lists** : `divide-y divide-border` or `gap-3` depending on density

### 3. Hierarchy through typography (never the box)
Use Tailwind utilities aligned on the design tokens:

| Usage | Class | Notes |
|---|---|---|
| Page title (h1) | `text-2xl font-semibold tracking-tight` | One per page |
| Section (h2) | `text-lg font-semibold` | |
| Subtitle / label | `text-sm font-medium` | |
| Body | `text-sm` | Default |
| Caption / hint | `text-xs text-muted-foreground` | |

Secondary color : `text-muted-foreground`. Never `text-zinc-500` / `text-gray-400` literals — they bypass dark mode.

### 4. Server vs Client by default
- **Server Component is the default** for every file in `app/`. No `'use client'` unless justified.
- `'use client'` is required ONLY when you need: `useState` / `useEffect` / `useRef` / event handlers / browser-only APIs / `useTheme` / a third-party Client Component.
- **Server Components fetch data** via `apiServer` (`@/lib/api/client`). Forms submit via Server Actions.
- **Client Components fetch via** `apiBrowser` (`@/lib/api/browser-client`) which proxies through `/api/proxy/*`. They NEVER call the backend directly.
- Compose: a Server page renders a Client form (`'use client'` only on the form file).

### 5. Semantic color tokens only
Forbidden to use `#hex`, `rgb(...)`, `text-zinc-*`, `bg-white`, `bg-black`. Always use the shadcn tokens:

- Backgrounds: `bg-background`, `bg-card`, `bg-popover`, `bg-muted`, `bg-accent`, `bg-sidebar`
- Foregrounds: `text-foreground`, `text-card-foreground`, `text-muted-foreground`, `text-sidebar-foreground`
- Brand: `bg-primary` / `text-primary-foreground`
- Status: `text-destructive`, `bg-destructive` (errors). For success / warning / info, use the chart tokens (`text-chart-2`, etc.) or compose with lucide icons + label.
- Borders: `border-border`, `border-input`, `border-sidebar-border`

Dark mode is automatic — toggling the `dark` class on `<html>` flips every token. Don't write conditional classes like `dark:bg-zinc-900` if the token already covers it.

### 6. shadcn primitives are mandatory
Before writing custom UI, check if shadcn already covers it:

| Need | Component | Import |
|---|---|---|
| Button | `<Button>` | `@/components/ui/button` |
| Form input | `<Input>` + `<Label>` | `@/components/ui/{input,label}` |
| Card layout | `<Card>` + `CardHeader/Content/Title/Description` | `@/components/ui/card` |
| Avatar | `<Avatar>` + `<AvatarFallback>` + `<AvatarImage>` | `@/components/ui/avatar` |
| Dropdown menu | `<DropdownMenu>` + sub-components | `@/components/ui/dropdown-menu` |
| Sheet (drawer) | `<Sheet>` + `<SheetContent>` | `@/components/ui/sheet` |
| Tooltip | `<Tooltip>` + `<TooltipTrigger>` + `<TooltipContent>` | `@/components/ui/tooltip` |
| Loading | `<Spinner>` (button) / `<Skeleton>` (placeholder) | `@/components/ui/{spinner,skeleton}` |
| Separator | `<Separator>` | `@/components/ui/separator` |
| Sidebar primitives | `<Sidebar*>` | `@/components/ui/sidebar` |
| Breadcrumb | `<Breadcrumb>` + `<BreadcrumbItem>` | `@/components/ui/breadcrumb` |
| Toast | `notify.*` (wrapper around sonner) | `@/lib/toast` |

If a need is not covered, run `pnpm dlx shadcn@latest add <component>` rather than writing custom markup.

### 7. Native accessibility
- **Icons-only buttons** must have `aria-label`: `<Button size="icon" aria-label="Ouvrir le menu"><MenuIcon/></Button>`
- **Touch targets** ≥ 44x44 px on mobile primary actions: prefer `h-11` or `h-12` on full-width CTAs. shadcn `<Button size="default">` is `h-9` — fine on desktop, prefer `size="lg"` (`h-11`) on mobile-critical actions.
- **Form labels** always present: `<Label htmlFor="email">` + `<Input id="email">` — never label-by-placeholder.
- **Focus visible** is provided by the design tokens (`outline-ring/50`). Don't `outline-none` without a replacement focus style.
- **Keyboard-only navigation** must work: `<Sidebar>` toggles with `Ctrl+B`, `<DropdownMenu>` traps focus correctly. Don't break these defaults.
- **Color-only forbidden** : status chips show an icon + label, not a coloured dot alone.

### 8. Mandatory states (loading / empty / error)
**Any page consuming data must handle the 3 states.** No "visual hole" during loads.

- **Loading** : `<Skeleton>` blocks shaped like the final layout — NOT a centered spinner on a blank page (use the spinner only for in-button or in-action loading)
- **Empty** : icon + explanatory text + CTA if relevant
- **Error** : message + "Retry" button (or refresh hint). Catch `ApiException` from server fetches; in Server Components, use `error.tsx` boundaries (`app/<route>/error.tsx`).

In Server Components prefer `Suspense` + `loading.tsx` boundaries:
```
app/(dashboard)/users/
  page.tsx        # Server: fetches data
  loading.tsx     # Skeleton
  error.tsx       # 'use client' — error UI with retry
```

### 9. User feedback via `notify`
Any user action result triggers a toast:
- `notify.success("Utilisateur créé")` after a successful Server Action
- `notify.error(e.message)` after a caught `ApiException`
- `notify.info(...)` / `notify.warning(...)` for contextual info

Never `import { toast } from "sonner"` directly — go through `@/lib/toast` so the wrapper stays the single point of integration.

### 10. Centralized navigation
- Hard-coded route strings are forbidden. Always import from `@/lib/routes`:
  ```ts
  import { ROUTES } from "@/lib/routes";
  redirect(ROUTES.dashboard);
  ```
- Internal navigation uses `<Link>` from `next/link` — never `<a href="...">` for internal routes.
- Programmatic navigation:
  - **Server**: `redirect(ROUTES.login)` from `next/navigation`.
  - **Client**: `useRouter()` + `router.push(ROUTES.dashboard)`.
- Sidebar items live in `components/layout/nav-config.ts` (`NAV_SECTIONS`). Adding a top-level page = adding an entry there.

---

## 🧰 Mandatory template primitives

Before writing a widget, verify the primitive doesn't already exist:

| Need | Primitive | Location |
|---|---|---|
| Icon | `lucide-react` (`<UserIcon />`, ...) | npm |
| Toast | `notify.{success,error,info,warning}` | `@/lib/toast` |
| Color / typo | Tailwind tokens (`bg-background`, `text-foreground`, ...) | `app/globals.css` |
| Server fetch | `apiServer.{get,post,...}` | `@/lib/api/client` |
| Client fetch | `apiBrowser.{get,post,...}` | `@/lib/api/browser-client` |
| Endpoints | `<DOMAIN>_ENDPOINTS` const | `@/lib/api/endpoints` |
| Errors | `ApiException` (`isUnauthorized`, `isValidation`) | `@/lib/api/exceptions` |
| Tokens | `getAccessToken()` / `setTokens()` / `clearTokens()` | `@/lib/auth/tokens` |
| Session | `getSession()` / `setSession()` / `clearSession()` | `@/lib/auth/session` |
| Server Action | `"use server"` files in `lib/<feature>/actions.ts` | reference: `lib/auth/actions.ts` |
| Cache (server) | `cached(...)` + `invalidate(tag)` | `@/lib/cache/server` |
| Cache (client, non-sensitive) | `clientCache.*` | `@/lib/cache/client` |
| Routes | `ROUTES.*` | `@/lib/routes` |
| Sidebar nav | `NAV_SECTIONS` | `components/layout/nav-config.ts` |
| Models | Zod schemas in `lib/models/<entity>.ts` | reference: `lib/models/user.ts` |
| Services | server-only modules in `lib/services/<domain>.ts` | reference: `lib/services/auth.ts` |
| shadcn UI | `@/components/ui/*` | local |
| User menu | `<UserMenu user={...} />` | `components/layout/user-menu.tsx` |

---

## ✅ Pre-build checklist (run mentally before coding a page)

1. **Does the need justify a new page** or would a panel inside an existing one suffice?
2. **Server or Client?** — default Server, justify any `'use client'`.
3. **Is there already a similar page** to mirror? (`dashboard/page.tsx` for KPI grid, `login/login-form.tsx` for forms)
4. **Does the page consume data?** → plan Loading / Empty / Error (`loading.tsx` + `error.tsx` next to `page.tsx`)
5. **Mutation form?** → Server Action in `lib/<feature>/actions.ts` + Client form with `useActionState`
6. **Which endpoints are touched?** → declare in `@/lib/api/endpoints`
7. **Which models?** → create Zod schemas in `lib/models/`
8. **Which navigation** leads to it? → add to `ROUTES` + `NAV_SECTIONS` if top-level
9. **Are touch targets ≥ 44x44 px on primary actions?**
10. **Is dark mode handled?** — verify by toggling `<ThemeToggle />`, all colors use tokens.

---

## 🚫 Refused anti-patterns

```tsx
// ❌ Hardcoded color
<div className="bg-zinc-900 text-white">
// ✅ Tokens
<div className="bg-background text-foreground">

// ❌ Custom hex
<div style={{ backgroundColor: "#1a1a1a" }}>
// ✅ Token-based
<div className="bg-card">

// ❌ Shadow
<div className="shadow-md rounded-lg">
// ✅ Flat
<div className="rounded-lg border border-border">

// ❌ Direct fetch from client
"use client";
const res = await fetch("https://api.example.com/users", { headers: { Authorization: ... } });
// ✅ via apiBrowser → /api/proxy
"use client";
import { apiBrowser } from "@/lib/api/browser-client";
const { data } = await apiBrowser.get<User[]>("/users");

// ❌ Direct fetch from server
const res = await fetch(`${process.env.API_BASE_URL}/users`);
// ✅ via apiServer
import { apiServer } from "@/lib/api/client";
const { data } = await apiServer.get<User[]>("/users");

// ❌ Token in localStorage
"use client";
localStorage.setItem("access_token", token);
// ✅ HttpOnly cookie via Server Action
"use server";
import { setTokens } from "@/lib/auth/tokens";
await setTokens({ accessToken, refreshToken });

// ❌ Hardcoded route
router.push("/dashboard");
// ✅ via ROUTES
import { ROUTES } from "@/lib/routes";
router.push(ROUTES.dashboard);

// ❌ sonner direct
import { toast } from "sonner";
toast.success("Saved");
// ✅ notify wrapper
import { notify } from "@/lib/toast";
notify.success("Saved");

// ❌ useEffect for data fetch in a Client Component
"use client";
useEffect(() => { fetch("/api/users").then(setUsers) }, []);
// ✅ Fetch in Server Component, pass data as prop
// app/(dashboard)/users/page.tsx (Server)
const { data } = await apiServer.get<User[]>("/users");
return <UsersTable initial={data} />;

// ❌ 'use client' on a leaf that doesn't need it
"use client";
export function Title() { return <h1>Hello</h1>; }
// ✅ Server Component (no directive)
export function Title() { return <h1>Hello</h1>; }
```

---

## 📝 Reference page template (Server Component with data + states)

```tsx
// app/(dashboard)/<feature>/page.tsx
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { apiServer } from "@/lib/api/client";
import { type Item, ItemSchema } from "@/lib/models/item";

export default async function FeaturePage() {
  const response = await apiServer.get<unknown[]>("/items");
  const items = response.data.map((raw) => ItemSchema.parse(raw));

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Items</h1>
        <p className="text-sm text-muted-foreground">Liste de tous les items.</p>
      </div>

      {items.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {items.map((item) => (
            <li key={item.id} className="px-4 py-3">{item.name}</li>
          ))}
        </ul>
      )}
    </main>
  );
}

function EmptyState() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Aucun item</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Créez votre premier item pour commencer.
      </CardContent>
    </Card>
  );
}
```

```tsx
// app/(dashboard)/<feature>/loading.tsx
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    </main>
  );
}
```

```tsx
// app/(dashboard)/<feature>/error.tsx
"use client";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-12 text-center">
      <h2 className="text-lg font-semibold">Une erreur est survenue</h2>
      <p className="text-sm text-muted-foreground">{error.message}</p>
      <Button onClick={reset}>Réessayer</Button>
    </main>
  );
}
```

---

## 🔄 How to customize this skill

For each new project:
1. Adapt the **Art direction** at the top (style, mode, target audience, density)
2. Add rules specific to the project's domain (e.g. table density for analytics dashboards, density rules, tone of voice)
3. Update the **typography scale** if the app uses a different grid
4. Add / remove mandatory primitives if the project integrates others (charts library, table library, command palette)
5. Extend the **Pre-build checklist** with business invariants (e.g. "every page must be embeddable", "every list must support search")
