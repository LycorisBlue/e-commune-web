# Bugs du projet

> Log vivant des bugs. Un bug = une régression ou un comportement non attendu. Les améliorations vont dans `TASKS.md`.

---

## 🐛 Format d'un bug

```markdown
### [BUG-XXX] Titre court et descriptif
- **Sévérité** : `critical` (crash / data loss) / `high` (feature majeure cassée) / `medium` (gêne contournable) / `low` (cosmétique)
- **Statut** : `open` / `investigating` / `in_progress` / `fixed` / `wont_fix` / `duplicate` / `cannot_reproduce`
- **Reporter** : @nom (ou QA / utilisateur)
- **Date** : YYYY-MM-DD HH:MM
- **Version app** : 1.0.0
- **Environnement** : `dev` / `preview` / `prod`
- **Navigateur** : Chrome 131 / Firefox 132 / Safari 18 / ...
- **OS** : macOS / Windows / iOS / Android
- **Build** : `dev` (`pnpm dev`) / `prod` (`pnpm build && pnpm start`)

#### Étapes pour reproduire
1. Ouvrir l'app
2. Aller sur ...
3. Cliquer sur ...
4. Observer ...

#### Comportement attendu
Ce qui devrait se passer.

#### Comportement observé
Ce qui se passe réellement.

#### Logs / captures
```
<exception trace ou request log>
```

- ![Screenshot](path/to/screenshot.png)

#### Hypothèses
Pistes d'investigation :
- ...

#### Cause racine (post-mortem)
À remplir après diagnostic.

#### Correctif
- **Approche** : description courte du fix
- **Commit** : `<hash>`
- **PR** : #...
- **Fixed in version** : 1.0.1

#### Vérification
- [ ] Reproduit avant fix
- [ ] Plus reproduit après fix
- [ ] Test de régression ajouté (si pertinent)
- [ ] Validé sur les principaux navigateurs (Chrome / Firefox / Safari)
```

---

## 🚨 Ouverts

> Triés par sévérité décroissante.

### [BUG-XXX] ...

---

## 🔍 En investigation

### [BUG-XXX] ...

---

## ✅ Fixés

> Garder les 30 derniers. Au-delà, archiver dans `BUGS-archive-YYYY.md`.

### [BUG-XXX] ...

---

## 🚫 Won't fix / Duplicates

### [BUG-XXX] ...
- **Raison** : ...
- **Duplique** : `[BUG-YYY]` (si applicable)

---

## 📊 Métriques

| Période | Ouverts | Fixés | Sévérité moyenne |
|---|---|---|---|
| Sprint courant | 0 | 0 | — |
| Mois courant | 0 | 0 | — |

> Mettre à jour à la fin de chaque sprint.
