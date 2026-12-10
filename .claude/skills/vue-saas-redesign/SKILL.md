---
name: vue-saas-redesign
description: Redesign a Vue 3 (or Nuxt 3) application into a modern, polished SaaS-style interface — replace the top navigation bar with a collapsible left sidebar app shell (icon rail + mobile drawer), introduce design tokens for spacing, color, radius, shadow and typography with dark mode, and harmonize page headers, buttons, cards, tables and forms. Works with the styling stack the project already has (Tailwind, Vuetify, PrimeVue, Element Plus, Naive UI, Quasar or plain CSS) instead of adding a new one. Audits the app and proposes a plan for approval before touching code. Use this skill whenever the user wants to modernize, restyle, revamp, clean up or "make professional" a Vue app's UI, move navigation from a header into a sidebar, turn an app into an admin/dashboard layout, fix inconsistent spacing across views, or add dark mode to a Vue app — even if they never say "SaaS" or "redesign".
---

# Vue 3 SaaS Redesign

Turn an existing Vue 3 app into a modern SaaS interface: a left sidebar for navigation, a slim top bar inside the content area, a consistent spacing rhythm, a restrained palette with light and dark themes, and page-level components that all look like they belong to the same product.

The hard part is not drawing a sidebar. It is doing the redesign **without breaking the app**: every route and action stays reachable, business logic is untouched, the existing UI library is reused rather than fought, and the diff stays reviewable. That is why the workflow starts with an audit and a plan the user approves.

## Workflow

### Phase 1 — Audit (read-only)

Do not edit anything in this phase. Build an accurate picture of the app:

1. **Stack.** Read `package.json`. Identify Vue version, Nuxt or Vite, TypeScript, router, state (Pinia/Vuex), i18n, icon set, and the styling stack. Use the detection table in `references/stack-adapters.md`; a project can mix several (e.g. Vuetify + some Tailwind) — note which one owns layout.
2. **Shell.** Find where the current layout lives: `App.vue`, `layouts/*.vue` (Nuxt or custom), a `TopNav`/`Header`/`Navbar` component. Note everything the header contains, not just links: logo, dropdown menus, search, notifications, user menu, logout, language switcher, theme toggle, badges/counters.
3. **Navigation inventory.** List every destination from the router (`src/router/*`, `pages/` in Nuxt) and from the header. Flag routes that are only reachable from the header, routes with guards or `meta` (roles, `requiresAuth`, `layout: 'blank'` for login pages), and nested routes. This list is the contract — after the redesign every item must still be reachable.
4. **Styles.** Find global CSS/SCSS, existing variables or theme config, and estimate how ad hoc the spacing is (grep for raw `margin`/`padding`/`px` values or arbitrary Tailwind values like `mt-[13px]`).
5. **Views.** Skim each view to note which page-level patterns recur: page titles, action buttons, cards, tables, forms, empty states.
6. **Tooling baseline.** Note the scripts for build, type-check, lint and format (Prettier config?). If dependencies are installed, run the build once now so pre-existing errors are not later mistaken for regressions.

### Phase 2 — Plan, then stop for approval

Present a plan using this structure, then **stop and wait for the user's approval**. A redesign touches many files; agreeing on direction first is much cheaper than reworking a large diff.

```markdown
## Redesign plan

**Stack detected:** <e.g. Vite + Vue 3.4 + TS, vue-router 4, Tailwind 3.4, lucide-vue-next>
**Approach:** <one sentence, e.g. "Tailwind theme extended with CSS-variable tokens; new AppShell replaces TopNav">

### App shell
- Sidebar: <sections and items, in order, with icons>, collapsible to an icon rail, drawer below <breakpoint>
- Top bar (inside content area): <what moves there: page title/breadcrumbs, search, notifications…>
- Sidebar footer: <user menu, logout, theme toggle…>
- Routes kept outside the shell: <login, 404…>

### Design tokens
- <where they live, e.g. src/styles/tokens.css + tailwind.config.js mapping>
- Accent color: <kept from brand or proposed>

### Components harmonized
- <PageHeader, buttons, cards, tables, forms — and which views they affect>

### Files
- New: <list>
- Modified: <list>
- Removed: <e.g. TopNav.vue — only if nothing else imports it>

### Out of scope / open questions
- <anything ambiguous: brand colors, icon library to add, etc.>
```

Skip the stop only when the user has explicitly said to go ahead without waiting (e.g. "plan is pre-approved", "don't ask, just do it"). In that case still write the plan in your response, then continue.

### Phase 3 — Implement

Work in this order, because each step builds on the previous one:

1. **Tokens and theme** — `references/design-tokens.md`. Define tokens once, in the stack's native mechanism, light and dark.
2. **App shell** — `references/app-shell.md`. Sidebar, top bar, content area, collapse state, mobile drawer. Mount it as the layout for authenticated routes.
3. **Migrate navigation** — move every item from the inventory into the sidebar (or top bar / user menu). Then remove the old header, but only after confirming nothing else imports it.
4. **Page-level components** — `references/components.md`. Introduce a `PageHeader` and harmonize buttons, cards, tables and forms view by view. Change markup and classes, never logic.
5. **Dark mode** — wire the toggle and persistence; check every view in both themes for hard-coded colors that did not go through tokens.
6. **Responsive pass** — sidebar becomes a drawer on small screens; tables scroll horizontally; forms stack.

Stack-specific guidance (which component to use for the drawer, how the library expresses themes and dark mode) is in `references/stack-adapters.md` — read the section for the detected stack before step 1.

### Phase 4 — Verify

1. Run build, type-check and lint. Fix regressions you introduced; report pre-existing failures separately instead of silently fixing unrelated code.
2. If the project uses Prettier, format **only the files you created or modified** with the project's own Prettier version (`npx prettier --write <files>` via its scripts), then `prettier --check` the same files.
3. If you can run the dev server and a browser, look at each main view at desktop and mobile widths, in light and dark.
4. Walk the navigation inventory: every route and action reachable, active item highlighted on each route, guarded routes still guarded, login/blank layouts still outside the shell.
5. Report: what changed, files touched, how to run it, verification results (with failures stated plainly), and anything left for the user to decide.

## Design defaults

These are the defaults that make an interface read as "modern SaaS". Adapt them to the brand when the project already has one, but keep the system consistent.

- **Spacing:** a 4px base scale (4, 8, 12, 16, 20, 24, 32, 40, 48, 64). Every margin, padding and gap comes from it. Page padding 24–32px desktop, 16px mobile; gaps between cards 16–24px.
- **Shell:** sidebar 248px expanded, 64px collapsed; top bar 56–64px; content max-width around 1280px for reading-heavy pages, full width for data tables.
- **Color:** neutral grays for surfaces and text, one accent for primary actions and the active nav item, semantic colors (success, warning, danger, info) used only for status. Surfaces are separated by a subtle border or a one-step background shift, not by heavy shadows.
- **Shape:** radius 6–8px for controls, 10–12px for cards; shadows soft and rare (dropdowns, modals, sticky headers).
- **Typography:** one sans-serif family (keep the existing one or use the system stack / Inter if already available), a short scale (12, 14, 16, 18, 20, 24, 30), 14px base for dense app UI, semibold for headings rather than bold, tabular numbers in tables and stats.
- **Interaction:** visible focus rings (`:focus-visible`), hover states on every clickable row/item, transitions 150–200ms on color and width only, respect `prefers-reduced-motion`.

## Guardrails

- **Behavior is out of scope.** Don't change API calls, store logic, validation rules, route guards or emitted events. If a view's markup is tangled with logic, restructure the template minimally and leave the script alone.
- **Keep the existing stack.** Don't add a component library or switch CSS approach. A small icon package is acceptable if the app has none — list it in the plan.
- **Preserve every destination and action** from the navigation inventory, including the less visible ones (logout, language switcher, admin-only links behind role checks).
- **Keep i18n.** Reuse existing translation keys; add new keys (e.g. "Collapse sidebar") in every locale file rather than hard-coding text.
- **Accessibility is part of "polished":** a `<nav aria-label>` landmark, `aria-current="page"` on the active link (router-link does this), labelled icon-only buttons, `aria-expanded` on the collapse toggle, keyboard-reachable drawer that closes on Escape, and WCAG AA contrast in both themes.
- **Keep the diff reviewable.** Don't reformat or rename files you aren't otherwise changing.

## Reference files

- `references/stack-adapters.md` — detecting the styling stack and how each one (Tailwind v3/v4, Vuetify, PrimeVue, Element Plus, Naive UI, Quasar, plain CSS, Nuxt) expresses tokens, the sidebar and dark mode. Read the relevant section during the audit.
- `references/design-tokens.md` — the token set (light and dark values), the `useTheme` composable, avoiding the dark-mode flash on load.
- `references/app-shell.md` — shell structure, a reference `AppShell`/`AppSidebar` implementation, the `useSidebar` composable, building nav from router meta, accessibility details.
- `references/components.md` — PageHeader, buttons, cards, tables, forms and empty states, plus a procedure for cleaning up ad hoc spacing.
