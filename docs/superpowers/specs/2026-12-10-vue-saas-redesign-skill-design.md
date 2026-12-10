# Skill `vue-saas-redesign` : design

## Objectif

Un skill Claude Code qui redessine l'interface d'une application Vue 3 en style SaaS moderne : sidebar de navigation verticale à gauche à la place de la top-nav, espacements cohérents, rendu professionnel. Il est générique (toute app Vue 3) et testé d'abord sur `inventory-management`.

## Décisions

| Sujet | Choix |
| --- | --- |
| Portée | Générique : détecte router, i18n, CSS et icônes existants |
| Emplacement | `inventory-management/.claude/skills/vue-saas-redesign/` |
| Sidebar | Repliable (icônes seules, état mémorisé) et responsive (tiroir mobile) |
| Icônes | SVG inline, aucune dépendance ajoutée |
| Étendue | Shell + tokens + primitives partagées ; les vues ne sont pas réécrites |
| Structure | `SKILL.md` + gabarits de référence (approche A) |

## Structure

```
.claude/skills/vue-saas-redesign/
├── SKILL.md            # déclencheur + workflow en 6 étapes
├── checklist.md        # vérifications finales
└── reference/
    ├── tokens.css      # espacement (échelle 4px), couleurs, rayons, ombres, largeurs sidebar
    ├── primitives.css  # cartes, tableaux, badges, boutons, en-tête de page
    ├── AppSidebar.vue  # sidebar repliable + tiroir mobile
    └── NavIcon.vue     # icônes SVG inline par nom
```

## Workflow du SKILL.md

1. **Audit** : repérer le shell (`App.vue`), les routes, le système i18n, les couleurs et classes existantes, une éventuelle bibliothèque d'icônes.
2. **Tokens** : injecter `tokens.css` en remappant les couleurs existantes pour ne rien casser.
3. **Shell** : remplacer la top-nav par `AppSidebar` (logo, liens issus du router, bas de sidebar avec langue et profil) et une topbar mince portant les filtres. Layout `grid` sidebar + contenu.
4. **Primitives** : aligner cartes, tableaux, badges et boutons sur les tokens, sans réécrire les vues.
5. **Comportement** : repli en icônes persisté en `localStorage` (try/catch, rendu correct sans stockage), tiroir mobile sous 768px, focus clavier, `aria-current` sur le lien actif.
6. **Vérification** : build, puis contrôle visuel (Playwright MCP si disponible) à trois largeurs.

## Garde-fous

- Pas d'emojis, SVG inline uniquement, aucune nouvelle dépendance.
- Les clés i18n et la logique des modales (tâches, profil) sont conservées : seuls le template et les styles changent.
- Diff minimal par étape pour rester relisible.
- Toute création ou modification importante de `.vue` est déléguée à l'agent `vue-expert` (règle du `CLAUDE.md` du projet).
- Formatage Prettier uniquement si le projet l'utilise (ce n'est pas le cas ici).

## Tests du skill

Suivre `superpowers:writing-skills` : exécuter d'abord un agent sans le skill sur `inventory-management` pour observer le comportement de base, écrire le skill, relancer avec le skill et comparer. Critères de réussite : plus de top-nav, sidebar fonctionnelle (repli, mobile, clavier), build qui passe, i18n et modales intacts.

## Hors périmètre

Réécriture des vues et des modales, dark mode, ajout d'une bibliothèque d'icônes ou de composants.
