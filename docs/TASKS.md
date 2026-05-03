# Tâches du projet

> Liste vivante des tâches. Une tâche = une unité de travail livrable en < 2 jours. Les chantiers plus larges passent par un PRD (`docs/PRD.md`).

---

## 📋 Format d'une tâche

```markdown
### [TASK-XXX] Titre actionnable
- **Statut** : `todo` / `in_progress` / `review` / `done` / `blocked` / `cancelled`
- **Priorité** : `P0` (critique, bloquant release) / `P1` (haute, sprint courant) / `P2` (moyenne) / `P3` (nice-to-have)
- **Owner** : @nom
- **Estim** : `XS` (< 2 h) / `S` (< 1 j) / `M` (1-2 j) / `L` (> 2 j → split)
- **PRD** : `docs/PRD-<feature>.md` (si applicable)
- **Créée le** : YYYY-MM-DD
- **Mise à jour** : YYYY-MM-DD

#### Description
Quoi, pourquoi, contraintes éventuelles. Reste court — les détails vont dans le PRD ou le Blueprint UI.

#### Critères d'acceptation
- [ ] Critère 1 testable
- [ ] Critère 2 testable
- [ ] `pnpm lint && pnpm tsc --noEmit && pnpm build` passe
- [ ] (si UI) Conforme aux skills `screen-ux-blueprint` + `next-screen-design`

#### Sous-tâches
- [ ] Sous-tâche 1
- [ ] Sous-tâche 2

#### Dépendances
- Bloquée par : `[TASK-YYY]`
- Bloque : `[TASK-ZZZ]`

#### Notes
- Décision technique, lien commit, etc.
```

---

## 🔥 En cours

### [TASK-XXX] Exemple — Implémenter la liste des utilisateurs
- **Statut** : `todo`
- **Priorité** : `P1`
- **Owner** : @lycoris
- **Estim** : `M`
- **PRD** : —
- **Créée le** : YYYY-MM-DD

#### Description
Page `/users` qui affiche la liste paginée des utilisateurs avec search + filtre rôle. Lance le workflow `feature-dev` avec validation Blueprint UI.

#### Critères d'acceptation
- [ ] L'utilisateur voit la liste avec colonnes (nom, email, rôle, statut)
- [ ] Search côté serveur (query param `?search=`)
- [ ] Filtre rôle via `<Select>`
- [ ] Pagination (50 par page)
- [ ] États loading / empty / error gérés (`loading.tsx`, `error.tsx`)
- [ ] Navigation depuis la sidebar (entrée dans `NAV_SECTIONS`)
- [ ] Sanity build passe sans nouvelle erreur

#### Sous-tâches
- [ ] `USERS_ENDPOINTS` dans `lib/api/endpoints.ts`
- [ ] `lib/models/user-list.ts` (Zod schema paginé)
- [ ] `lib/services/users.ts`
- [ ] `app/(dashboard)/users/page.tsx`
- [ ] `app/(dashboard)/users/loading.tsx`
- [ ] `app/(dashboard)/users/error.tsx`
- [ ] Entrée dans `NAV_SECTIONS`

---

## 📝 À faire

> Tâches priorisées, non encore démarrées. Ordre = ordre d'attaque.

### [TASK-XXX] ...

---

## ⏸ Bloquées

### [TASK-XXX] ...
- **Bloquée par** : ...

---

## ✅ Terminé

> Garder les 20 dernières pour l'historique. Au-delà, archiver dans un fichier `TASKS-archive-YYYY.md`.

### [TASK-000] Setup template Next.js (done YYYY-MM-DD)
- Infrastructure : shell dashboard, couche réseau (apiServer/apiBrowser/proxy), auth cookies HttpOnly, agents Claude Code, skills design system. Voir `AI_LOG.md` pour le détail.

---

## 🚫 Annulées

### [TASK-XXX] ...
- **Raison** : ...
