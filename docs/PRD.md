# PRD — E-Commune Back-office (Mairie de Séguéla)

> 📄 **Fichier maître du projet.** Dupliquer en `PRD-<feature-slug>.md` pour chaque feature majeure (ex : `PRD-cartographie.md`, `PRD-export-sigcot.md`). Les petites évolutions vont directement dans `TASKS.md`.

---

## Métadonnées

| Champ | Valeur |
|---|---|
| **Auteur** | @lycoris |
| **Date de création** | 2026-05-03 |
| **Statut** | `in_progress` |
| **Version** | 1.0 |
| **Décideur** | Mairie de Séguéla / AMOAMAN |
| **Référence source** | CDC-ECOMM-001 |
| **Phase** | MVP / Proof of Concept |

---

## 1. Contexte & problème

La Mairie de Séguéla souffre d'une collecte fiscale manuelle opaque : les agents de terrain encaissent en espèces sans traçabilité numérique, la fraude est non détectable, et le Régisseur ne dispose d'aucun tableau de bord pour piloter le recouvrement en temps réel. Le back-office E-Commune est l'interface web destinée aux gestionnaires de la mairie (Maire, DGS, Régisseur) pour piloter, contrôler et exporter les données de collecte remontées depuis l'application mobile terrain.

---

## 2. Objectifs

- [ ] Permettre au Maire de suivre les recettes du jour en temps réel (vs objectif mensuel).
- [ ] Permettre au Régisseur de réconcilier les encaissements par agent avant versement au Trésor.
- [ ] Automatiser l'émission des rôles de patente et le calcul des pénalités (loi 2003-489).
- [ ] Fournir un export SIGCOT (CSV/Excel) pour intégration dans le système comptable de l'État.
- [ ] Visualiser la couverture fiscale de Séguéla sur une carte interactive (à jour / en retard).

---

## 3. Non-objectifs

- Moyen de paiement intégré (Mobile Money, carte) — post-MVP.
- Notifications SMS contribuable — post-MVP.
- Autres taxes que la taxe journalière de marché et la patente communale.
- Interconnexion bancaire directe avec le Trésor.
- Gestion d'état civil ou autres services non fiscaux.

---

## 4. Personas / utilisateurs cibles

| Rôle | Outil | Volume estimé |
|---|---|---|
| Maire | Back-office (desktop) | 1 utilisateur — lecture seule, pilotage |
| DGS | Back-office (desktop) | 1 utilisateur — pilotage |
| Régisseur / Receveur | Back-office (desktop) | 1-2 utilisateurs — saisie + export |

Plateforme : desktop (navigateur Chrome/Firefox), zone réseau couverte.

---

## 5. User stories

Référence complète : `../../docs/USER-STORIES_E-Commune_v1.0.md`

**Maire**
- US-MR-01 : En tant que Maire, je veux voir les recettes du jour en temps réel afin de suivre l'activité de collecte au quotidien.
- US-MR-02 : En tant que Maire, je veux voir le taux de recouvrement comparé à l'objectif mensuel afin de mesurer la performance.
- US-MR-03 : En tant que Maire, je veux une cartographie interactive de Séguéla (vert = à jour, rouge = en retard) afin d'identifier les contribuables à relancer.

**Régisseur / Receveur**
- US-RG-01 : En tant que Régisseur, je veux la liste des encaissements par agent afin d'effectuer le rapprochement de fin de journée.
- US-RG-02 : En tant que Régisseur, je veux générer automatiquement les avis de paiement de la patente.
- US-RG-03 : En tant que Régisseur, je veux que les pénalités de retard soient calculées automatiquement (majoration 100 %, loi 2003-489).
- US-RG-04 : En tant que Régisseur, je veux exporter les recettes en CSV/Excel formaté SIGCOT.

---

## 6. Exigences fonctionnelles

1. Authentification multi-rôles avec garde JWT (Maire, DGS, Régisseur) — accès différenciés par rôle.
2. Dashboard KPI Maire : recettes du jour, taux de recouvrement vs objectif mensuel, nombre de contribuables recensés.
3. Cartographie interactive de Séguéla via PostGIS : marqueurs géolocalisés des commerces, code couleur vert/rouge selon statut de paiement.
4. Page Encaissements : liste par agent collecteur, filtrable par date et par agent, total journalier par agent (rapprochement avant versement).
5. Module Patente : génération automatique des avis de paiement (rôles), calcul automatique des pénalités de retard (×2, loi 2003-489).
6. Export SIGCOT : bouton d'export générant un CSV ou Excel formaté pour le système comptable de l'État.
7. Séparation stricte des vues par rôle (Maire vs DGS vs Régisseur) via la navigation.

---

## 7. Exigences non-fonctionnelles

| Catégorie | Exigence |
|---|---|
| **Performance** | TTFB < 300 ms, LCP < 1.5 s sur connexion locale |
| **Sécurité** | JWT en cookies HttpOnly uniquement. Aucune donnée sensible en `localStorage`. Séparation back-office / mobile. |
| **Accessibilité** | Touch targets ≥ 44 px, ARIA, focus visible |
| **Plateforme** | Desktop uniquement (Chrome/Firefox), réseau local certifié |
| **Souveraineté** | Hébergement local certifié (pas de cloud étranger) |
| **i18n** | Français uniquement (MVP) |

---

## 8. UX / Wireframes

- Figma : [à remplir]
- Blueprint UI : à produire via `feature-plan` pour chaque écran
- Notes UX : Flat Design (shadcn radix-nova / neutral), pas de shadows, séparation via `border-border`. Design sobre adapté au contexte administratif municipal.

---

## 9. Considérations techniques

- **Stack** : Next.js 16 + React 19 + Tailwind v4 + shadcn/UI (radix-nova / neutral)
- **Base de données** : PostgreSQL + PostGIS (géolocalisation des commerces)
- **API** : Node.js — REST sécurisée par JWT, consommée via `apiServer` (SSR) et `apiBrowser` (BFF proxy)
- **Cartographie** : Leaflet.js ou Mapbox GL JS avec données PostGIS
- **Export** : génération CSV/Excel côté serveur (Server Action ou API route)
- **Endpoints à définir** : `GET /v1/dashboard/kpis`, `GET /v1/encaissements`, `GET /v1/contribuables/map`, `POST /v1/roles/patente`, `GET /v1/export/sigcot`
- **Modèles** : `EncaissementSchema`, `ContribuableSchema`, `RolePatente`, `KpiDashboard`
- **Cache** : `cached()` sur les KPIs (TTL court ~30 s), `invalidate("encaissements")` après sync mobile

---

## 10. Risques & dépendances

| Risque / dépendance | Impact | Mitigation |
|---|---|---|
| API Node.js pas prête | Bloquant | Mock via MSW + feature flags `kBypassAuth` / `kDebugApi` |
| Données PostGIS non peuplées | Bloquant carte | Jeu de données test géolocalisées pour Séguéla |
| Format SIGCOT non documenté | Bloquant export | Obtenir spécification exacte auprès du Trésor public ivoirien |
| Faible débit réseau local | Performance | SSR max, pas de client-heavy, pas de gros assets |

---

## 11. Métriques de succès

- Recettes collectées numériquement vs recettes N-1 sur la zone pilote (marché de Séguéla).
- Taux de couverture du recensement numérique vs registre papier.
- Disponibilité du back-office : 0 crash bloquant pendant la recette technique.
- Temps de génération export SIGCOT < 5 s pour 1 mois de données.

---

## 12. Questions ouvertes

- [ ] Format exact attendu par SIGCOT (colonnes, encodage, séparateur) ?
- [ ] Qui est le Régisseur nommé pour les tests pilotes ?
- [ ] Objectif mensuel de recouvrement à intégrer dans le KPI (valeur cible fixe ou paramétrable) ?
- [ ] Fournisseur de tuiles cartographiques disponible sans internet (tuiles offline) ?

---

## 13. Timeline

| Mois | Phase | Livrables back-office |
|---|---|---|
| 1 — Mai 2026 | Cadrage et conception | Maquettes UI, modélisation BDD, définition endpoints |
| 2 — Juin 2026 | Développement cœur | Auth, encaissements, module patente + pénalités |
| 3 — Juillet 2026 | Dashboard et pilote | KPI Maire, cartographie, export SIGCOT, recette technique |

---

## 14. Décisions d'architecture

### Décision 1 — BFF Proxy pour les appels client
- **Date** : 2026-05-02
- **Contexte** : Les tokens JWT ne doivent jamais être lisibles côté JS.
- **Décision** : Tous les appels client passent par `/api/proxy/[...path]` qui lit les cookies HttpOnly et relaie vers le backend Node.js.
- **Alternatives écartées** : Exposer le token en `localStorage` (rejeté pour raison de sécurité).
- **Conséquences** : Légère latence supplémentaire sur les mutations client, acceptable sur réseau local.

### Décision 2 — Next.js 16 proxy.ts (ex-middleware)
- **Date** : 2026-05-02
- **Contexte** : Next 16 a renommé `middleware.ts` en `proxy.ts`.
- **Décision** : Utiliser `proxy.ts` avec export nommé `proxy` (ou default). Wrapper `invalidate(tag)` pour `revalidateTag` (second arg obligatoire en Next 16).
- **Conséquences** : Tous les agents doivent lire `AGENTS.md` avant de toucher aux couches Next.js.

---

## 15. Changelog du PRD

| Date | Auteur | Changement |
|---|---|---|
| 2026-05-03 | @lycoris | Initialisation depuis CDC-ECOMM-001 + PRD_E-Commune_v1.0.md |
