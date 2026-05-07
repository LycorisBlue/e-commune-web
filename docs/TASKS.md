# Tâches — E-Commune Back-office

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

_Aucune tâche en cours._

---

## 📝 À faire

> Tâches priorisées, non encore démarrées. Ordre = ordre d'attaque.

### [TASK-001] Authentification multi-rôles (Maire, DGS, Régisseur)
- **Statut** : `todo`
- **Priorité** : `P0`
- **Owner** : @lycoris
- **Estim** : `M`
- **PRD** : `docs/PRD.md`
- **Créée le** : 2026-05-03

#### Description
Brancher l'auth JWT sur l'API Node.js. L'utilisateur se connecte avec email + mot de passe, le backend retourne `access` + `refresh`. Les vues et la navigation sidebar doivent être filtrées selon le rôle (`maire`, `dgs`, `regisseur`).

#### Critères d'acceptation
- [ ] Login via `POST /v1/auth/login` — tokens en cookies HttpOnly (`app_access`, `app_refresh`, `app_session`)
- [ ] Logout vide les cookies
- [ ] `proxy.ts` redirige vers `/login` si cookie absent
- [ ] Sidebar affiche uniquement les sections autorisées pour le rôle connecté
- [ ] `pnpm lint && pnpm tsc --noEmit && pnpm build` passe

#### Sous-tâches
- [ ] Définir `AUTH_ENDPOINTS` dans `lib/api/endpoints.ts`
- [ ] Adapter `lib/auth/actions.ts` (`loginAction`) à l'API E-Commune
- [ ] Enrichir `UserSchema` avec le champ `role: 'maire' | 'dgs' | 'regisseur'`
- [ ] Filtrer `NAV_SECTIONS` par rôle dans `components/layout/nav-config.ts`
- [ ] Tester le flux complet login → dashboard → logout

---

### [TASK-002] Définir la couche API — endpoints + modèles E-Commune
- **Statut** : `todo`
- **Priorité** : `P0`
- **Owner** : @lycoris
- **Estim** : `S`
- **PRD** : `docs/PRD.md`
- **Créée le** : 2026-05-03

#### Description
Déclarer tous les endpoints E-Commune dans `lib/api/endpoints.ts` et créer les modèles Zod correspondants. Bloque toutes les features métier.

#### Critères d'acceptation
- [ ] `DASHBOARD_ENDPOINTS`, `ENCAISSEMENT_ENDPOINTS`, `CONTRIBUABLE_ENDPOINTS`, `PATENTE_ENDPOINTS`, `EXPORT_ENDPOINTS` déclarés
- [ ] Modèles Zod : `KpiDashboard`, `EncaissementSchema`, `ContribuableSchema`, `RolePatenteSchema`
- [ ] `pnpm tsc --noEmit` passe

#### Sous-tâches
- [ ] `lib/api/endpoints.ts` — groupes de constantes par domaine
- [ ] `lib/models/kpi-dashboard.ts`
- [ ] `lib/models/encaissement.ts`
- [ ] `lib/models/contribuable.ts`
- [ ] `lib/models/role-patente.ts`

#### Dépendances
- Bloque : `[TASK-003]`, `[TASK-004]`, `[TASK-005]`, `[TASK-006]`, `[TASK-007]`

---

### [TASK-003] Dashboard KPIs Maire (recettes du jour + taux de recouvrement)
- **Statut** : `todo`
- **Priorité** : `P0`
- **Owner** : @lycoris
- **Estim** : `M`
- **PRD** : `docs/PRD.md`
- **Créée le** : 2026-05-03

#### Description
Page `/dashboard` affichant les KPIs en temps quasi-réel pour le Maire : recettes du jour, taux de recouvrement vs objectif mensuel, nombre de contribuables recensés. Visible par les rôles `maire` et `dgs`.

#### Critères d'acceptation
- [ ] Recettes du jour (montant total encaissé aujourd'hui) affiché en grand
- [ ] Barre de progression taux de recouvrement vs objectif mensuel
- [ ] Nombre de contribuables recensés (total cumulé)
- [ ] Rafraîchissement automatique (revalidation courte ~30 s ou polling)
- [ ] États loading / empty / error gérés
- [ ] `pnpm lint && pnpm tsc --noEmit && pnpm build` passe
- [ ] Conforme aux skills `screen-ux-blueprint` + `next-screen-design`

#### Sous-tâches
- [ ] `lib/services/dashboard.ts` — `getDashboardKpis()` via `apiServer`
- [ ] `lib/cache/server.ts` — `cached(getDashboardKpis, { key: "kpis", tags: ["kpis"], ttl: 30 })`
- [ ] `app/(dashboard)/dashboard/page.tsx` — Server Component, affichage KPIs
- [ ] Composants UI : `KpiCard`, `RecoveryProgressBar`

#### Dépendances
- Bloquée par : `[TASK-001]`, `[TASK-002]`

---

### [TASK-004] Page Encaissements — liste par agent + rapprochement
- **Statut** : `todo`
- **Priorité** : `P0`
- **Owner** : @lycoris
- **Estim** : `M`
- **PRD** : `docs/PRD.md`
- **Créée le** : 2026-05-03

#### Description
Page `/encaissements` listant tous les paiements encaissés sur le terrain, regroupés par agent collecteur, filtrables par date. Permet au Régisseur de vérifier les montants déclarés avant versement au Trésor (US-RG-01).

#### Critères d'acceptation
- [ ] Liste paginée des encaissements (date, agent, contribuable, montant, statut)
- [ ] Filtre par date (date picker)
- [ ] Total par agent sur la période filtrée
- [ ] Export ligne par ligne disponible (ou renvoi vers TASK-007)
- [ ] Visible par rôle `regisseur` uniquement
- [ ] États loading / empty / error gérés
- [ ] `pnpm lint && pnpm tsc --noEmit && pnpm build` passe
- [ ] Conforme aux skills `screen-ux-blueprint` + `next-screen-design`

#### Sous-tâches
- [ ] `lib/services/encaissements.ts`
- [ ] `app/(dashboard)/encaissements/page.tsx`
- [ ] `app/(dashboard)/encaissements/loading.tsx`
- [ ] Entrée `Encaissements` dans `NAV_SECTIONS` (rôle `regisseur`)

#### Dépendances
- Bloquée par : `[TASK-001]`, `[TASK-002]`

---

### [TASK-005] Module Patente — émission des rôles
- **Statut** : `todo`
- **Priorité** : `P1`
- **Owner** : @lycoris
- **Estim** : `M`
- **PRD** : `docs/PRD.md`
- **Créée le** : 2026-05-03

#### Description
Page `/patente` permettant au Régisseur de déclencher la génération automatique des avis de paiement (rôles) de la patente communale pour les contribuables concernés (US-RG-02).

#### Critères d'acceptation
- [ ] Liste des contribuables assujettis à la patente avec statut (à jour / en retard)
- [ ] Bouton « Générer les avis » déclenche la création des rôles côté API
- [ ] Confirmation avant action
- [ ] Feedback succès/erreur via `notify.success` / `notify.error`
- [ ] `pnpm lint && pnpm tsc --noEmit && pnpm build` passe

#### Sous-tâches
- [ ] `lib/services/patente.ts` — `getRolesList()`, `generateRoles()` (Server Action)
- [ ] `app/(dashboard)/patente/page.tsx`
- [ ] Entrée `Patente` dans `NAV_SECTIONS`

#### Dépendances
- Bloquée par : `[TASK-001]`, `[TASK-002]`

---

### [TASK-006] Calcul automatique des pénalités de retard (loi 2003-489)
- **Statut** : `todo`
- **Priorité** : `P1`
- **Owner** : @lycoris
- **Estim** : `S`
- **PRD** : `docs/PRD.md`
- **Créée le** : 2026-05-03

#### Description
Afficher et appliquer les pénalités de retard sur les rôles en souffrance : majoration de 100 % du montant dû (référence légale : loi ivoirienne 2003-489). Le calcul est effectué côté API ; le front affiche le montant principal + pénalité + total (US-RG-03).

#### Critères d'acceptation
- [ ] Colonne pénalité visible sur la liste des rôles en retard
- [ ] Montant total = montant principal × 2 affiché clairement
- [ ] Référence légale visible en tooltip ou note de bas de page
- [ ] `pnpm tsc --noEmit` passe

#### Dépendances
- Bloquée par : `[TASK-005]`

---

### [TASK-007] Export SIGCOT (CSV / Excel)
- **Statut** : `todo`
- **Priorité** : `P1`
- **Owner** : @lycoris
- **Estim** : `S`
- **PRD** : `docs/PRD.md`
- **Créée le** : 2026-05-03

#### Description
Bouton d'export sur la page Encaissements (ou page dédiée) générant un fichier CSV ou Excel au format SIGCOT pour intégration dans le système comptable de l'État ivoirien (US-RG-04).

#### Critères d'acceptation
- [ ] Bouton « Exporter SIGCOT » visible pour le rôle `regisseur`
- [ ] Téléchargement immédiat du fichier (Server Action ou API route)
- [ ] Format conforme à la spec SIGCOT (à valider avec `[QUESTION-OUVERTE]`)
- [ ] Génération < 5 s pour 1 mois de données

#### Sous-tâches
- [ ] `app/api/export/sigcot/route.ts` — génération fichier côté serveur
- [ ] Bouton export dans `app/(dashboard)/encaissements/page.tsx`

#### Dépendances
- Bloquée par : `[TASK-004]`

---

### [TASK-008] Cartographie interactive Séguéla
- **Statut** : `todo`
- **Priorité** : `P1`
- **Owner** : @lycoris
- **Estim** : `L`
- **PRD** : `docs/PRD.md`
- **Créée le** : 2026-05-03

#### Description
Page `/carte` affichant une carte interactive de Séguéla avec les commerces recensés géolocalisés. Code couleur : vert (contribuable à jour), rouge (en retard). Données géospatiales via PostGIS (US-MR-03).

#### Critères d'acceptation
- [ ] Carte centrée sur Séguéla au chargement
- [ ] Marqueurs géolocalisés pour chaque contribuable recensé
- [ ] Code couleur vert / rouge selon statut de paiement
- [ ] Click sur marqueur = fiche contribuable (nom, type d'activité, statut)
- [ ] Visible par les rôles `maire` et `dgs`
- [ ] États loading / empty gérés
- [ ] `pnpm lint && pnpm tsc --noEmit && pnpm build` passe

#### Sous-tâches
- [ ] Choix librairie carte (Leaflet ou Mapbox GL JS — décision à prendre)
- [ ] `lib/services/contribuables.ts` — `getContribuablesGeo()` retournant GeoJSON
- [ ] `app/(dashboard)/carte/page.tsx` — `'use client'` pour la carte interactive
- [ ] Composant `MapView` avec clustering si > 100 marqueurs
- [ ] Entrée `Carte` dans `NAV_SECTIONS`

#### Dépendances
- Bloquée par : `[TASK-001]`, `[TASK-002]`
- **Note** : tâche L → envisager split en TASK-008a (infra carte) + TASK-008b (données + code couleur)

---

## ⏸ Bloquées

_Aucune tâche bloquée pour l'instant._

---

## ✅ Terminé

> Garder les 20 dernières pour l'historique. Au-delà, archiver dans un fichier `TASKS-archive-YYYY.md`.

### [TASK-000] Setup template Next.js (done 2026-05-02)
Shell dashboard (sidebar + header + auth gate), couche réseau (`apiServer`/`apiBrowser`/proxy), auth cookies HttpOnly, agents Claude Code, skills design system. Voir `AI_LOG.md` pour le détail.

---

## 🚫 Annulées

_Aucune._
