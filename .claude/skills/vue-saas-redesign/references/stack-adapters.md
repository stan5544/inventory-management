# Stack adapters

Use the project's existing styling stack for everything. This file says how to recognize each stack and how it expresses the three things the redesign needs: **tokens/theme**, **the sidebar shell**, and **dark mode**.

## Contents

- Detection table
- Tailwind CSS (v3 and v4)
- Vuetify 3
- PrimeVue (v3 and v4)
- Element Plus
- Naive UI
- Quasar
- Plain CSS / SCSS
- Nuxt 3 specifics
- Mixed stacks

## Detection table

| Signal in `package.json` / files | Stack |
|---|---|
| `tailwindcss` dep; `tailwind.config.*`; `@tailwind base` (v3) or `@import "tailwindcss"` (v4) in CSS | Tailwind |
| `vuetify`; `createVuetify` in `main.*` or `plugins/vuetify.*` | Vuetify 3 |
| `primevue`; `app.use(PrimeVue, …)`; `@primevue/themes` (v4) or `primevue/resources/themes` (v3) | PrimeVue |
| `element-plus`; `app.use(ElementPlus)` or unplugin auto-import with `ElementPlusResolver` | Element Plus |
| `naive-ui`; `<n-config-provider>` | Naive UI |
| `quasar` / `@quasar/app-vite`; `quasar.config.*` | Quasar |
| none of the above; `.css`/`.scss` files and `<style scoped>` | Plain CSS / SCSS |
| `nuxt` | Nuxt 3 (combine with one of the above) |

Check the installed version (lockfile or `node_modules/<pkg>/package.json`) when the major version changes the API — Tailwind 3 vs 4 and PrimeVue 3 vs 4 differ a lot.

---

## Tailwind CSS

**Tokens.** Keep the source of truth as CSS custom properties (see `design-tokens.md`) and map them into Tailwind so utilities stay idiomatic:

- **v3** — in `tailwind.config.js`, `darkMode: 'class'` and `theme.extend.colors`:
  ```js
  colors: {
    surface: { DEFAULT: 'rgb(var(--color-surface) / <alpha-value>)', muted: 'rgb(var(--color-surface-muted) / <alpha-value>)' },
    border: 'rgb(var(--color-border) / <alpha-value>)',
    fg: { DEFAULT: 'rgb(var(--color-fg) / <alpha-value>)', muted: 'rgb(var(--color-fg-muted) / <alpha-value>)' },
    accent: { DEFAULT: 'rgb(var(--color-accent) / <alpha-value>)', fg: 'rgb(var(--color-accent-fg) / <alpha-value>)' },
  }
  ```
  For the `<alpha-value>` form, store tokens as space-separated RGB channels (`--color-surface: 255 255 255;`).
- **v4** — no JS config by default. Declare tokens in CSS with `@theme` and switch dark values with a custom variant:
  ```css
  @import "tailwindcss";
  @custom-variant dark (&:where(.dark, .dark *));
  @theme {
    --color-surface: var(--surface);
    --color-accent: var(--accent);
  }
  ```
  Then `bg-surface`, `text-accent` work and `:root` / `.dark` redefine `--surface`, `--accent`.

Tailwind's default spacing scale already is a 4px scale, so "consistent spacing" mostly means **removing arbitrary values** (`p-[13px]`) and limiting yourself to a few steps (`p-4`, `p-6`, `gap-4`, `gap-6`, `space-y-6`).

**Shell.** Build `AppShell.vue` / `AppSidebar.vue` with utilities (reference markup in `app-shell.md`). If the project already has `@headlessui/vue` or Radix Vue, use its Dialog for the mobile drawer; otherwise the plain implementation in `app-shell.md` is enough.

**Dark mode.** Toggle the `dark` class on `<html>` (`useTheme` in `design-tokens.md`). Prefer token-based classes over pairs like `bg-white dark:bg-gray-900` — pairs duplicate the palette in every template.

---

## Vuetify 3

**Tokens.** Use Vuetify's theme system rather than parallel CSS variables. In `createVuetify`:
```js
theme: {
  defaultTheme: 'light',
  themes: {
    light: { dark: false, colors: { primary: '#4F46E5', background: '#F8FAFC', surface: '#FFFFFF', 'on-surface': '#0F172A' } },
    dark:  { dark: true,  colors: { primary: '#818CF8', background: '#0B1120', surface: '#111827', 'on-surface': '#E5E7EB' } },
  },
},
defaults: {
  VBtn: { variant: 'flat', rounded: 'md', class: 'text-none' },
  VCard: { rounded: 'lg', elevation: 0, border: true },
  VTextField: { variant: 'outlined', density: 'comfortable' },
  VDataTable: { density: 'comfortable' },
},
```
`defaults` is the main lever for consistency: one place to make every button, card and field look the same. `class: 'text-none'` removes Material's uppercase buttons, one of the strongest "dated" signals. Use Vuetify's spacing helpers (`pa-4`, `ma-6`, `ga-4`; 1 unit = 4px).

**Shell.** Inside `<v-app>`:
```vue
<v-navigation-drawer v-model="drawer" :rail="rail" :permanent="mdAndUp" :temporary="!mdAndUp" width="248" rail-width="64">
  <v-list nav density="compact">
    <v-list-item v-for="item in items" :key="item.to" :to="item.to" :prepend-icon="item.icon" :title="item.title" />
  </v-list>
  <template #append><!-- user menu, collapse toggle --></template>
</v-navigation-drawer>
<v-app-bar flat border="b" height="60"> … </v-app-bar>
<v-main><v-container fluid class="pa-6"><router-view /></v-container></v-main>
```
Use `useDisplay()` for `mdAndUp`. Remove the old `v-app-bar` nav links/tabs; keep the app bar for page title, search and actions.

**Dark mode.** `const theme = useTheme(); theme.global.name.value = isDark ? 'dark' : 'light'` (Vuetify 3.7+ also has `theme.change()`), persisted with the `useTheme` pattern from `design-tokens.md` (name your composable differently to avoid clashing with Vuetify's `useTheme`, e.g. `useColorScheme`).

---

## PrimeVue

**Tokens.**
- **v4** — styled mode with a preset. Customize with `definePreset(Aura, { semantic: { primary: { 50: '{indigo.50}', …, 950: '{indigo.950}' } } })` and pass `theme: { preset: MyPreset, options: { darkModeSelector: '.dark' } }`. Spacing/radius live in the preset's `semantic`/`components` tokens.
- **v3** — theme CSS file import (`primevue/resources/themes/lara-light-indigo/theme.css`). Dark mode means swapping theme files or moving to v4's preset system; don't migrate major versions as part of a redesign — note it as out of scope.

**Shell.** PrimeVue has no app-shell component. Build `AppSidebar.vue` from `app-shell.md` and use `PanelMenu` or `Menu` for nested items if useful; `Drawer` (v4, `Sidebar` in v3) for the mobile drawer. `Avatar` + `Menu` (popup) for the user menu.

**Dark mode.** Toggle the class matching `darkModeSelector` on `<html>`.

---

## Element Plus

**Tokens.** Element Plus is driven by CSS variables (`--el-color-primary`, `--el-border-radius-base`, `--el-font-size-base`, …). Override them in a global stylesheet on `:root`, and map your own tokens to them so custom components and Element components agree:
```css
:root { --el-color-primary: var(--color-accent-hex); --el-border-radius-base: 6px; }
```
(Element Plus needs hex for some derived shades; set `--el-color-primary-light-3` etc. if hover colors look off.)

**Shell.** `el-container` > `el-aside` (width bound to collapse state) + `el-container` > `el-header` + `el-main`. Navigation: `<el-menu :collapse="collapsed" router :default-active="$route.path">` with `el-menu-item` / `el-sub-menu`. Mobile: `el-drawer` with the same menu.

**Dark mode.** `import 'element-plus/theme-chalk/dark/css-vars.css'` and toggle the `dark` class on `<html>` (VueUse `useDark()` if VueUse is installed).

---

## Naive UI

**Tokens.** `<n-config-provider :theme="isDark ? darkTheme : null" :theme-overrides="overrides">` with `overrides = { common: { primaryColor, borderRadius: '6px', fontSize: '14px' } }`. Use `n-space`/`n-flex` sizes or your token CSS for spacing.

**Shell.** `n-layout has-sider` > `n-layout-sider` (`collapse-mode="width"`, `:collapsed-width="64"`, `:width="248"`, `show-trigger`) with `n-menu` (`:collapsed`, `:options` built from routes, render labels as `RouterLink`). Mobile: `n-drawer`.

**Dark mode.** Swap `darkTheme`; also toggle a class on `<html>` if non-Naive parts use tokens.

---

## Quasar

**Tokens.** Brand colors in `quasar.config` (`framework.config.brand`) or `src/css/quasar.variables.scss`; spacing classes `q-pa-md`, `q-gutter-md` (xs 4, sm 8, md 16, lg 24, xl 48).

**Shell.** `QLayout view="lHh Lpr lFf"` with `QDrawer` (`show-if-above`, `:mini="mini"`, `:width="248"`, `:mini-width="64"`, `bordered`) and `QHeader` for the top bar; `QList`/`QItem` with `:to` for nav.

**Dark mode.** `Dark` plugin: `$q.dark.set(true | false | 'auto')`.

---

## Plain CSS / SCSS

**Tokens.** Create `src/styles/tokens.css` with the full set from `design-tokens.md`, import it first in `main.*`. If the project uses SCSS, keep tokens as CSS custom properties (they switch at runtime for dark mode) and optionally alias SCSS variables to them.

**Shell.** Use the reference implementation in `app-shell.md` with scoped styles.

**Dark mode.** `[data-theme="dark"]` or `.dark` on `<html>` redefining the color tokens.

Also add a small base layer (box-sizing, body font and background from tokens, `:focus-visible` ring) — plain-CSS apps often lack one, and it accounts for much of the "unpolished" feel.

---

## Nuxt 3 specifics

- The shell goes in `layouts/default.vue` (with `<slot />`), and `app.vue` renders `<NuxtLayout><NuxtPage /></NuxtLayout>`. Pages that should stay outside the shell use `definePageMeta({ layout: 'blank' })` (create `layouts/blank.vue`).
- Navigation items come from `pages/` routes; use `<NuxtLink>` instead of `<router-link>`.
- Dark mode: use `@nuxtjs/color-mode` (`useColorMode()`) if installed — it handles SSR and the load flash. Otherwise apply the class via `useHead({ htmlAttrs: { class } })` and read the preference from a cookie so the server renders the right theme.
- Persisting sidebar collapse: `useCookie('sidebar-collapsed')` avoids the SSR hydration mismatch that `localStorage` causes.

## Mixed stacks

When two systems coexist (e.g. Vuetify components + Tailwind utilities), pick the component library as the owner of the theme and make the other read from it (point Tailwind colors at the library's CSS variables, such as `rgb(var(--v-theme-primary))`). Don't define the same palette twice.
