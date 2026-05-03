# Journal des actions IA

> **Append-only.** Une entrée par action significative effectuée par Claude (ou autre agent IA) sur le projet.
> Résumé en **2-3 phrases maximum**, suivi d'une liste concise des fichiers touchés.
> Les agents `feature-dev`, `feature-code` et tout assistant doivent y appendre une entrée à la fin de leur travail.

---

## 📝 Format d'une entrée

```markdown
### YYYY-MM-DD HH:MM — Titre court (mode impératif, ex : "Ajouter la liste utilisateurs")
**Résumé (2-3 phrases)** : ce qui a été fait, pourquoi, et le résultat principal. Reste factuel — pas de marketing.

**Fichiers touchés** :
- `path/to/file.tsx` — création / modification / suppression — <nature en 5 mots>
- ...

**Référence** : `PRD-<feature>.md` / `TASK-XXX` / `BUG-XXX` (ou `—` si action ad-hoc)
**Agent** : `feature-dev` / `feature-code` / human-in-the-loop / ...
**Vérification** : `pnpm lint && pnpm tsc --noEmit && pnpm build` ✅ / ❌ / non lancé
```

---

## 📜 Entrées

> Plus récent en haut.

### 2026-05-02 — Setup initial du template Next.js
**Résumé** : Mise en place du shell dashboard (sidebar groupée + header + auth gate) avec layout `(auth)` / `(dashboard)`, couche réseau (`apiServer` server-only + `apiBrowser` via BFF proxy `/api/proxy/[...path]`), auth en cookies HttpOnly purs (`app_access`, `app_refresh`, `app_session`), modèles Zod, wrappers `notify` / `clientCache` / `cached`. shadcn radix-nova installé avec 14 primitives. La base est portable et opinionée, calquée sur l'architecture du dashboard `internal-irixflow`.

**Fichiers touchés** :
- `lib/routes.ts`, `lib/dev-flags.ts`, `lib/toast.ts` — création — primitives transverses
- `lib/models/user.ts` — création — Zod schema + helpers (`getInitials`, `getFullName`)
- `lib/api/{exceptions,logger,endpoints,client,browser-client}.ts` — création — couche HTTP server + BFF
- `lib/auth/{tokens,session,refresh,actions}.ts` — création — cookies HttpOnly + Server Actions
- `lib/services/auth.ts` — création — exemple service métier
- `lib/cache/{server,client}.ts` — création — wrappers `unstable_cache` + `localStorage`
- `app/api/proxy/[...path]/route.ts` — création — BFF proxy avec refresh 401
- `app/api/auth/refresh/route.ts` — création — endpoint helper
- `proxy.ts` — création — garde de session (Next 16 — ex middleware.ts, renommé après warning de dépréciation)
- `components/providers/theme-provider.tsx` — création — wrapper next-themes
- `components/layout/{app-sidebar,sidebar-nav,nav-config,app-header,user-menu,theme-toggle}.tsx` — création — shell layout
- `app/layout.tsx` — modif — ThemeProvider + TooltipProvider + Toaster + métadonnées
- `app/page.tsx` — refactor — redirect selon session
- `app/(auth)/{layout,login/page,login/login-form}.tsx` — création — flux login
- `app/(dashboard)/{layout,dashboard/page}.tsx` — création — shell + KPI placeholder
- `components/ui/*` — installation — 14 primitives shadcn (sidebar, avatar, dropdown-menu, separator, tooltip, sheet, sonner, spinner, skeleton, input, label, card, breadcrumb + button)
- `package.json` — modif — `zod`, `next-themes`

**Référence** : —
**Agent** : human-in-the-loop (Claude Opus assistant)
**Vérification** : `pnpm tsc --noEmit` ✅

---

### 2026-05-02 — Création du workflow multi-agent + skills
**Résumé** : Mise en place de 5 agents Claude Code (`feature-dev` orchestrateur + `feature-explore`, `feature-plan`, `feature-code`, `feature-test`) et de 2 skills (`next-screen-design` pour les règles de design system Web, `screen-ux-blueprint` pour la pensée UI). Le workflow impose une validation utilisateur entre la phase Plan et la phase Code, et les skills sont consultées automatiquement avant tout travail sur page.

**Fichiers touchés** :
- `.claude/agents/feature-dev.md` — création — orchestrateur
- `.claude/agents/feature-explore.md` — création — phase contexte
- `.claude/agents/feature-plan.md` — création — phase plan + Blueprint UI
- `.claude/agents/feature-code.md` — création — phase implémentation
- `.claude/agents/feature-test.md` — création — phase validation lint/tsc/build
- `.claude/skills/next-screen-design/SKILL.md` — création — design system Web
- `.claude/skills/screen-ux-blueprint/SKILL.md` — création — pensée UI
- `.claude/settings.json` — création — config minimale

**Référence** : —
**Agent** : human-in-the-loop (Claude Opus assistant)
**Vérification** : non applicable (fichiers de configuration)

---

### 2026-05-02 — Création du dossier docs
**Résumé** : Ajout de 4 templates de documentation projet (PRD, TASKS, BUGS, AI_LOG) dans `docs/`. L'AI_LOG est append-only et tracé par les agents pour garder une mémoire courte des actions effectuées sur le projet.

**Fichiers touchés** :
- `docs/PRD.md` — création — template PRD
- `docs/TASKS.md` — création — backlog vivant
- `docs/BUGS.md` — création — log de bugs
- `docs/AI_LOG.md` — création — journal des actions IA

**Référence** : —
**Agent** : human-in-the-loop (Claude Opus assistant)
**Vérification** : non applicable

---

<!-- Append new entries above this line -->
