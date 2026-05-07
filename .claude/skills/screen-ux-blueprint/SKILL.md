---
name: screen-ux-blueprint
description: Mental framework to DESIGN a Next.js page or UI component before coding. Forces an inventory of required UI elements, their visual disposition (top-down, hierarchy, groupings), in-depth accessibility (semantic HTML, ARIA, focus order, touch targets, dynamic type) and all edge case states (loading / empty / error / offline / overflow). Must be consulted by feature-plan and feature-code as soon as a page or component is being created or modified. Complementary to next-screen-design which defines the HOW (design system rules) — this one defines the WHAT and WHERE.
disable-model-invocation: false
---

> 🧠 **This skill is a thinking framework**, not a rule catalogue. It forces you to reason about what must exist on screen, where, and why — BEFORE writing a single line of code.

## Distinction with `next-screen-design`

| Skill | Answers |
|---|---|
| **`screen-ux-blueprint`** (this skill) | **WHAT** to display, **WHERE** to place it, **HOW** to make it accessible |
| **`next-screen-design`** | **WITH WHICH RULES** (Flat Design, primitives `notify`/`ROUTES`/`apiServer`/`apiBrowser`, shadcn, Server vs Client, anti-patterns) |

Both are consulted in parallel. This skill produces a **blueprint** that the code applies while respecting the rules of the other.

---

## 📋 The Blueprint — artifact to produce BEFORE code

For each page or substantial component to create or modify, produce (mentally or explicitly in the plan) the blueprint below. As long as these 7 sections are not filled in, **you are not ready to code**.

```
## UI Blueprint: <Page Name>

### 1. Goal (1 sentence)
What the user accomplishes on this page (outcome, not task).

### 2. Primary action (ONE only)
The single action the page must favor. Visible without scroll, contrasted.

### 3. Element inventory
**Above the fold (visible without scroll, prioritized):**
- <element> — role
- ...

**Below the fold (scrollable, secondary):**
- <element> — role
- ...

**Out of flow (modals / sheets / dialogs):**
- <element> — trigger

### 4. Disposition (top → bottom, in reading order)
1. <Position> — <element> — <why at this spot>
2. ...

### 5. Edge case states
- **Initial loading** : <what to display> (`loading.tsx` if Server-fetched)
- **Loading during action** (submit, refresh) : <feedback>
- **Empty** : <message + CTA if relevant>
- **Error** (network / API) : <message + retry> (`error.tsx` boundary if Server-fetched)
- **Offline** (if feature depends on network) : <behavior>
- **Partial data** (some fields missing API-side) : <fallback>
- **Overflow** (long text, long list, missing image) : <handling>

### 6. Accessibility (beyond design system rules)
- **Semantic HTML** : `<main>`, `<header>`, `<nav>`, `<section>`, `<article>` used correctly
- **ARIA labels** : icon-only buttons, non-textual badges → `aria-label="..."`
- **Focus order** : logical tab order (semantic HTML order; `tabIndex` only as last resort)
- **Touch targets** : interactive elements ≥ 44x44 px on mobile critical paths (`h-11`+ for primary)
- **Dynamic type / 200% zoom** : layout absorbs zoom without horizontal scroll? (use `flex-wrap`, `min-w-0`, avoid fixed widths on text)
- **Contrast** : text on background, checked in light AND dark mode (the design tokens guarantee this if you use them)
- **Announcements** : important state changes announced (`aria-live="polite"` regions, or `notify.*` toasts which sonner makes accessible by default)
- **Color-only hints forbidden** : no info carried by color alone (red error → also add icon + text)

### 7. Navigation
- **Entry** : from which pages / which triggers (deep link, push, action)
- **Exit** : where the user can go (back, primary CTA, secondary CTA)
- **Back behavior** : what happens if the user navigates back mid-action (half-filled form)?
```

---

## 🎯 How to think about element inventory

Ask yourself these questions in order:

### Q1 — What is the user goal?
- "See my orders" → list page
- "Complete my profile" → form page
- "Track my delivery in real time" → tracking page
- "Discover restaurants" → exploration page

The goal drives the inventory. **One page = one goal.** If you see two, you probably have two pages.

### Q2 — What is the primary action?
**One only.** If you hesitate between two, the other becomes a secondary action (icon in header, item in a dropdown, discreet link).

Examples:
- Cart page → primary = "Place order"
- Profile page → primary = "Save" (if editable) or none (if read-only)
- List page → primary = "Create" (top-right button) or "Filter"

### Q3 — What must the user see without scrolling?
Identify the **critical above-the-fold**:
1. Understand where they are (title / context / breadcrumb)
2. See the most important info (KPIs, status, alert)
3. Reach the primary action

Everything else moves down.

### Q4 — What is secondary / optional?
Demote:
- Metadata (creation date, ID)
- Destructive actions (delete → discreet button, confirmation dialog)
- Details that 80 % of users will never open → folded in an `<Accordion>`, `<Tabs>`, or another page

### Q5 — Is there out-of-flow content?
- Destructive confirmation → `<AlertDialog>` (shadcn)
- Choice from a short list → `<DropdownMenu>` or `<Select>`
- Rich details → another page or full-screen `<Sheet>`
- Toast feedback → `notify.*` (`@/lib/toast`)

---

## 🧱 Common Next.js dashboard disposition patterns

### Item list
```
Page header (title + "Create" button on the right)
─────────────────────
Filters bar (search input + status select + date range — optional)
─────────────────────
<Table> (or list of <Card>s)
  ├─ Row 1
  ├─ Row 2
  └─ ...
─────────────────────
Pagination (if > 50 items)
```

### Detail
```
Breadcrumb (back to list)
─────────────────────
Page header (entity name + status badge + secondary actions in dropdown)
─────────────────────
KPI block (if entity has metrics)
─────────────────────
Tabs (Info / Activity / Settings) — if the entity has multiple facets
─────────────────────
[Sticky footer with primary action — only if critical]
```

### Form
```
Page header (title + breadcrumb)
─────────────────────
<Card> wrapping the form
  ├─ Field 1 (<Label> + <Input> + helper / error)
  ├─ Field 2
  └─ ...
─────────────────────
Action row: Cancel (ghost) / Save (primary)
```

Always wire `useActionState` for forms calling Server Actions. Use semantic order so tab navigation works without `tabIndex`:
```tsx
<form action={formAction} className="flex flex-col gap-4">
  <Label htmlFor="email">Email</Label>
  <Input id="email" name="email" type="email" autoComplete="email" required />
  ...
  <Button type="submit" disabled={pending}>{pending ? <Spinner /> : null} Save</Button>
</form>
```

### Dashboard / overview
```
Page header (title + date range picker)
─────────────────────
KPI grid (2-4 metrics in <Card>s)
─────────────────────
Chart row (1-2 large charts)
─────────────────────
Recent activity / shortcuts (optional)
```

### Multi-step / wizard
```
Page header (title + progress indicator "Step 2/4")
─────────────────────
Step question / title (large)
Short description
─────────────────────
Step-specific inputs
─────────────────────
Buttons: "Previous" (ghost, left) / "Next" (primary, right)
```

---

## ♿ Accessibility — beyond the design system

### Semantic HTML in the right place
- Use `<main>` once per page (in the page-level layout). The `(dashboard)/layout.tsx` already wraps children in a `<div className="flex flex-1 flex-col">` — your page can render its own `<main>`.
- `<header>` for page-level headers, `<nav>` for navigation lists.
- `<button>` for actions, `<a>` (`<Link>`) for navigation. Never the reverse.
- Decorative elements → `aria-hidden="true"`.

### Focus order for forms
Semantic HTML order = tab order. You almost never need `tabIndex`. Make sure inputs are in DOM order matching reading order.

For multi-step flows: when navigating to a new step, focus the first interactive element via a `useRef` + `useEffect`.

### Minimum touch targets
- Mobile primary actions: `h-11` (44px) minimum, `h-12` recommended for full-width CTAs.
- Desktop: shadcn defaults are fine (`size="default"` is `h-9`). For density-critical icons, `size="icon"` (`size-9`) is acceptable.
- Spacing between targets: `gap-2` minimum to avoid mistaps.

### Dynamic Type / 200% browser zoom
The browser can scale up to 200%. A robust layout must:
- Use `flex` / `grid` with `flex-wrap` for headers that combine title + actions
- NEVER constrain a fixed `h-*` on a container holding text — use `min-h-*` if you need a floor
- Test at 200% zoom in DevTools — no horizontal scroll on the body

### Color-only = forbidden
Any information carried by color MUST also be carried by:
- An icon (`<CheckCircleIcon className="text-chart-2" />` for success, `<AlertCircleIcon className="text-destructive" />` for error)
- Explicit text ("Delivered", "Failed")
- A shape (filled vs outline badge, underline, etc.)

### Change announcements
- Important changes (success, error, finished loading) → `notify.*` (sonner is screen-reader friendly by default)
- For inline updates (e.g. async list refresh), add `aria-live="polite"` on the container

---

## 📐 Edge cases — the anti-hole checklist

For each page consuming data, EXPLICITLY plan:

| State | Trigger | What the user sees |
|---|---|---|
| **Initial loading** | RSC fetch in progress | `loading.tsx` next to `page.tsx` with skeletons matching the final layout |
| **Loading on action** | Form submit, mutation, pull-to-refresh | Local indicator (button → `<Spinner>`, list footer with skeleton row) |
| **Empty** | Empty data, no error | Icon + message + CTA "Create the first one" if relevant |
| **Network error** | `ApiException` | `error.tsx` boundary with message + "Retry" (`reset()`) |
| **Offline** | (to anticipate) | Top banner "Hors-ligne — données mises en cache" |
| **Partial data** | `null` fields API-side | Fallback `—` or grey text, no crash |
| **Long text** | 200-char title | `truncate` + `title="..."` for full text on hover, or `line-clamp-2` |
| **Very long list** | >100 items | Pagination or virtualization (`@tanstack/react-virtual`) |
| **Missing image** | url 404 | `<Image onError>` fallback OR `<Avatar>` with `<AvatarFallback>` |

If the page handles only one of these states, it is incomplete.

---

## ✅ Final checklist before `feature-code`

Before flagging the blueprint as ready, verify that:

1. ✅ The **goal** fits in one sentence
2. ✅ The **primary action** is unique
3. ✅ The **inventory** separates above-the-fold / below-the-fold / out-of-flow
4. ✅ The **disposition** is ordered top-down with justification of each position
5. ✅ The **5 edge cases** are planned (loading / empty / error / offline / overflow)
6. ✅ The **accessibility** lists: semantic HTML, ARIA, focus order, touch targets, dynamic type, contrast
7. ✅ The **navigation** specifies entry, exit, and back behavior

If a box is missing, do not move to implementation. Iterate on the blueprint.

---

## 🔄 Per-project customization — E-Commune Back-office

### Audience
Agents administratifs municipaux (Maire, DGS, Régisseur) — desktop uniquement, profil non-technique, contexte mairie ivoirienne. Privilégier la lisibilité et la clarté sur la densité.

### Disposition patterns supplémentaires

#### KPI Dashboard (vue Maire)
```
Page header (titre "Tableau de bord" + date/période courante)
─────────────────────
KPI grid — 3 cards : Recettes du jour / Taux de recouvrement / Contribuables recensés
─────────────────────
Barre de progression : recouvrement vs objectif mensuel (avec % et montant)
─────────────────────
[Raccourci vers Carte et Encaissements]
```

#### Encaissements par agent (vue Régisseur)
```
Page header (titre + filtre date + bouton "Exporter SIGCOT")
─────────────────────
Résumé journalier : total encaissé tous agents confondus (card en haut)
─────────────────────
Table dense : date | agent | contribuable | montant | statut
  (tri par agent, filtrable par date)
─────────────────────
Sous-total par agent (sticky footer de groupe ou ligne de rupture)
─────────────────────
Pagination (si > 50 lignes)
```

#### Module Patente / Rôles
```
Page header (titre + bouton "Générer les avis")
─────────────────────
Filtre : statut (à jour / en retard / tous) + type d'activité
─────────────────────
Table : contribuable | montant | échéance | pénalité | total dû | statut
─────────────────────
[Bouton "Générer" en haut-droit → AlertDialog de confirmation]
```

### Edge cases spécifiques E-Commune

| État | Déclencheur | Ce que l'utilisateur voit |
|---|---|---|
| **Données en attente de sync** | Agents hors-ligne non encore synchronisés | Bandeau info `notify.info("X paiements en attente de synchronisation")` |
| **Objectif mensuel non configuré** | Valeur KPI manquante | KPI recouvrement affiche `—` + lien vers paramètres |
| **Format SIGCOT manquant** | Export déclenché sans config | `notify.error("Format SIGCOT non configuré. Contacter l'administrateur.")` |
| **Aucun agent actif aujourd'hui** | Tableau encaissements du jour vide | Empty state avec message "Aucun encaissement enregistré aujourd'hui" |
| **Rôle non autorisé** | Maire tente d'accéder à `/patente` | Redirection vers `/dashboard` + `notify.warning("Accès réservé au Régisseur")` |
| **Pénalité applicable** | Échéance dépassée | Cellule montant en `text-destructive` + icône alerte + tooltip "Majoration 100 % (loi 2003-489)" |

### Contraintes spécifiques
- **Pas de BottomSheet** : contexte desktop — toujours utiliser `AlertDialog` ou `Sheet` shadcn pour les confirmations.
- **Cartographie : composant `'use client'`** — la carte (Leaflet/Mapbox) est forcément client-side. Envelopper dans un `Suspense` avec skeleton rectangulaire.
- **Export SIGCOT** : déclenchement via `<form action={exportAction}>` (Server Action) qui renvoie un fichier, pas une mutation en `apiBrowser`.
- **Recettes en temps réel** : le dashboard KPI utilise `revalidatePath` ou un TTL court (≤ 30 s) via `cached()`. Ne pas faire de polling côté client.
- **Densité tables** : pour les tableaux d'encaissements, utiliser `text-xs` sur les données et `h-9` sur les lignes (`compact`). Colonnes monétaires right-alignées (`text-right tabular-nums`).
