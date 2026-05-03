<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version (Next.js 16) has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

Known points to remember:
- `revalidateTag(tag, profile)` — Next 16 requires a second argument (cache life profile). Use the `invalidate(tag)` wrapper from `@/lib/cache/server` which passes `"default"` by default.
- `cookies()` is async — always `await cookies()`.
- `params` in route handlers / dynamic pages is a `Promise` — `await context.params`.
- `middleware.ts` has been renamed to `proxy.ts` at the project root, with the export named `proxy` (or a default export). Same API, same `config.matcher`.
<!-- END:nextjs-agent-rules -->

---

# Template conventions

Next.js 16 + React 19 + Tailwind v4 + shadcn (radix-nova / neutral). Used for internal dashboards. Read this BEFORE coding.

## Architecture

```
app/
├── layout.tsx                   # ThemeProvider + TooltipProvider + Toaster + fonts
├── page.tsx                     # redirect → /dashboard or /login
├── (auth)/                      # public routes (inverted guard)
│   ├── layout.tsx
│   └── login/{page,login-form}.tsx
├── (dashboard)/                 # protected routes (guard + shell)
│   ├── layout.tsx               # SidebarProvider + AppSidebar + AppHeader + SidebarInset
│   └── dashboard/page.tsx
└── api/
    ├── proxy/[...path]/route.ts # BFF for client-side authenticated fetches
    └── auth/refresh/route.ts

proxy.ts                          # session cookie guard on (dashboard) — Next 16 renamed middleware to proxy

components/
├── ui/                          # shadcn primitives
├── layout/                      # app-sidebar, sidebar-nav, nav-config, app-header, user-menu, theme-toggle
└── providers/                   # theme-provider (next-themes)

hooks/use-mobile.ts

lib/
├── utils.ts                     # cn()
├── routes.ts                    # ROUTES.* — always import from here
├── dev-flags.ts                 # IS_DEV, kBypassAuth, kDebugApi
├── toast.ts                     # notify.{success,error,info,warning}
├── api/
│   ├── client.ts                # apiServer (server-only) — auth via HttpOnly cookies
│   ├── browser-client.ts        # apiBrowser (client) — routes through /api/proxy
│   ├── endpoints.ts             # AUTH_ENDPOINTS, etc. — one const per domain
│   ├── exceptions.ts            # ApiException + helpers
│   └── logger.ts                # debug-only
├── auth/
│   ├── tokens.ts                # HttpOnly cookies app_access / app_refresh
│   ├── session.ts               # HttpOnly cookie app_session (user snapshot)
│   ├── refresh.ts               # server-only refresh logic
│   └── actions.ts               # loginAction, logoutAction (Server Actions)
├── services/auth.ts             # example service
├── models/user.ts               # Zod schema + helpers
└── cache/
    ├── server.ts                # cached() + invalidate() (unstable_cache + revalidateTag)
    └── client.ts                # localStorage wrapper (NON-sensitive only)

docs/{PRD,TASKS,BUGS,AI_LOG}.md
.claude/agents/feature-{dev,explore,plan,code,test}.md
.claude/skills/{screen-ux-blueprint,next-screen-design}/SKILL.md
```

## Non-negotiable rules

### Server vs Client
- **Server Components by default** in `app/`. `'use client'` ONLY for state, effects, event handlers, browser APIs, or a third-party Client Component.
- **Server fetch**: `apiServer` (`@/lib/api/client`).
- **Client fetch**: `apiBrowser` (`@/lib/api/browser-client`) — routes through `/api/proxy/*`. NEVER `fetch` the backend directly from a Client Component.

### Auth
- Tokens in HttpOnly cookies (`app_access` + `app_refresh`) — no token ever readable by JS.
- Session snapshot in HttpOnly cookie (`app_session`) for fast user display.
- Read / write exclusively via `@/lib/auth/tokens` and `@/lib/auth/session` (server-only).
- Login / logout via Server Actions (`@/lib/auth/actions`).
- `proxy.ts` (Next 16's renamed `middleware.ts`) does NOT validate the JWT — it just checks cookie presence. Real validation happens at the backend on each API call.

### Endpoints, models, services
- Endpoints grouped by domain in `@/lib/api/endpoints` (`AUTH_ENDPOINTS`, `USERS_ENDPOINTS`, ...).
- Models = Zod schemas (`UserSchema`) — `type User = z.infer<typeof UserSchema>`. No classes.
- Services = `import "server-only"` modules consuming `apiServer`, parsing with Zod, returning typed data.
- Client mutations = Server Actions with `useActionState`.

### Cache
- **Server**: `cached(fn, { key, tags, ttl })` then `invalidate(tag)` after mutation.
- **Client**: `clientCache.*` for UI prefs only. NEVER for sensitive data.

### Routes & navigation
- Always import `ROUTES` from `@/lib/routes` — never hard-code paths.
- `<Link>` from `next/link` for internal nav.
- `redirect(ROUTES.x)` server-side; `useRouter().push(ROUTES.x)` client-side.

### Sidebar
- Items live in `components/layout/nav-config.ts` (`NAV_SECTIONS`).
- New top-level page = new entry. Icons via `lucide-react`.

### Styling
- Tailwind v4 + shadcn tokens (`bg-background`, `text-foreground`, `bg-card`, `border-border`, `bg-sidebar*`, `text-destructive`, ...).
- No `#hex`, no `rgb(...)`, no `text-zinc-*`. Tokens handle dark mode automatically.
- Flat Design: no `shadow-*`, separation via `border-border` or `<Separator />`.

### Toasts
- `notify.success/error/info/warning` from `@/lib/toast`. NEVER `import { toast } from "sonner"` directly.

### Errors
- Every API error arrives as `ApiException`. Catch with `if (err instanceof ApiException)`, read `err.message`, `err.isUnauthorized`, `err.isValidation`, `err.errors`.

### Imports
- Alias `@/...` only. No `../../..`.

### Comments
- No comments describing *what* the code does. Only *why* when non-obvious.

## Claude Code workflow

5 agents in `.claude/agents/` orchestrate a feature end-to-end:

```
"add the users list"
   │
   ▼
feature-dev (orchestrator)
   ├─ feature-explore  →  context dossier (read-only)
   ├─ feature-plan     →  file-by-file plan + UI Blueprint
   ├─ ⏸ User validation (yes / adjustments)
   ├─ feature-code     →  implementation
   ├─ feature-test     →  pnpm lint && pnpm tsc --noEmit && pnpm build
   └─ Append to docs/AI_LOG.md
```

All agents and the main assistant MUST apply:
- `.claude/skills/terse-output/SKILL.md` — communication rules (no preamble, no trailing summary, bullets over prose)

Before any UI work, the `plan` / `code` / `test` agents MUST consult:
- `.claude/skills/screen-ux-blueprint/SKILL.md` — UI thinking framework (Blueprint in 7 sections)
- `.claude/skills/next-screen-design/SKILL.md` — design system rules

For bug fixes / refactors / docs, write the request to Claude WITHOUT going through `feature-dev` (the orchestrator explicitly refuses these cases).

## Environment variables

Place in `.env.local` (never commit):

```
API_BASE_URL=http://localhost:8000/v1
```

Add others as needed. Any variable exposed to the client must be prefixed `NEXT_PUBLIC_`.
