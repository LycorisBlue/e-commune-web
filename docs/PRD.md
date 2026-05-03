# PRD : <Nom de la feature>

> 📄 **Template** — Dupliquer ce fichier en `PRD-<feature-slug>.md` pour chaque nouvelle feature majeure (ex : `PRD-onboarding.md`, `PRD-billing-portal.md`). Les petites évolutions vont directement dans `TASKS.md`.

---

## Métadonnées

| Champ | Valeur |
|---|---|
| **Auteur** | @nom |
| **Date de création** | YYYY-MM-DD |
| **Statut** | `draft` / `review` / `approved` / `in_progress` / `shipped` / `archived` |
| **Version** | 0.1 |
| **Décideur** | @nom (qui valide la livraison) |

---

## 1. Contexte & problème

> Pourquoi cette feature ? Quel problème utilisateur ou métier résout-elle ? Quelles données justifient la priorité (NPS, support tickets, demande répétée, opportunité business) ?

—

## 2. Objectifs

> Résultats mesurables — pas de tâches techniques.

- [ ] Objectif 1 (ex : « réduire de 30 % les abandons à l'étape de paiement »)
- [ ] Objectif 2

---

## 3. Non-objectifs

> Ce que la feature NE fait PAS. Sert à cadrer le scope et à éviter le creep.

- ...

---

## 4. Personas / utilisateurs cibles

> Qui utilise la feature ? Pour quel volume estimé ? Sur quelle plateforme (desktop, tablette) ?

—

## 5. User stories

> Format : « En tant que <persona>, je veux <action>, afin de <bénéfice> ».

- En tant que ..., je veux ..., afin de ...
- En tant que ..., je veux ..., afin de ...

---

## 6. Exigences fonctionnelles

> Liste numérotée. Une exigence = une phrase actionnable et testable.

1. ...
2. ...
3. ...

---

## 7. Exigences non-fonctionnelles

| Catégorie | Exigence |
|---|---|
| **Performance** | TTFB < 300 ms, Largest Contentful Paint < 1.5 s sur 4G |
| **Accessibilité** | Conformité aux règles `screen-ux-blueprint` (touch targets ≥ 44 px, ARIA, dynamic type, focus visible) |
| **SEO** (si pertinent) | Métadonnées, sitemap, robots |
| **i18n** | Langues supportées |
| **Analytics** | Événements à tracker |
| **Sécurité** | Tokens en cookies HttpOnly uniquement. Aucune donnée sensible en `localStorage`. |

---

## 8. UX / Wireframes

> Lien Figma, croquis, ou référence directe au **Blueprint UI** que produit la skill `screen-ux-blueprint` lors du workflow `feature-dev`.

- Figma : [lien]
- Blueprint UI : `docs/blueprints/<feature>.md` ou inline ci-dessous
- Notes UX : ...

---

## 9. Considérations techniques

> Vue d'ensemble pour l'agent `feature-explore`.

- **Endpoints touchés** : ex. `POST /v1/orders`, `GET /v1/orders/:id`
- **Modèles à créer / étendre** : ex. `OrderSchema`, ajout du champ `voucherCode` à `CartSchema`
- **Server Actions à créer** : ex. `createOrderAction`, `cancelOrderAction`
- **Cache à invalider** : tags `revalidateTag("orders_list")` après mutation
- **Pages à créer** : `app/(dashboard)/orders/page.tsx`, `app/(dashboard)/orders/[id]/page.tsx`
- **Sidebar** : ajout d'un item dans `NAV_SECTIONS`

---

## 10. Risques & dépendances

| Risque / dépendance | Impact | Mitigation |
|---|---|---|
| Backend pas prêt | bloquant | Mock côté front via MSW, feature flag |
| ... | ... | ... |

---

## 11. Métriques de succès

> Comment savoir, post-livraison, que la feature fonctionne.

- Funnel : taux de conversion étape X → Y
- Engagement : sessions / DAU / temps passé
- Qualité : erreurs 5xx, latence p95
- Business : revenus / commandes / NPS

---

## 12. Questions ouvertes

> À résoudre avant `approved`.

- [ ] ?
- [ ] ?

---

## 13. Timeline

| Jalon | Date cible | Livrables |
|---|---|---|
| MVP (P0) | YYYY-MM-DD | Exigences 1-3 |
| V1 | YYYY-MM-DD | Exigences 4-6 |
| Polish | YYYY-MM-DD | Animations, edge cases |

---

## 14. Décisions d'architecture (ADR-like)

> À remplir au fur et à mesure si une décision structurante est prise.

### Décision 1 — <titre>
- **Date** : YYYY-MM-DD
- **Contexte** : ...
- **Décision** : ...
- **Alternatives écartées** : ...
- **Conséquences** : ...

---

## 15. Changelog du PRD

| Date | Auteur | Changement |
|---|---|---|
| YYYY-MM-DD | @nom | Création |
