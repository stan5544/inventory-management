# App shell

The shell is the frame every authenticated page lives in:

```
┌────────────┬──────────────────────────────────────────┐
│  Logo      │  Top bar: title / breadcrumbs · search · │
│            │           notifications · actions        │
│  ▸ Nav     ├──────────────────────────────────────────┤
│  ▸ Nav     │                                          │
│  Section   │   Content (padding 24–32px,              │
│  ▸ Nav     │   max-width where useful)                │
│            │                                          │
│ ─────────  │                                          │
│  User menu │                                          │
│  « Collapse│                                          │
└────────────┴──────────────────────────────────────────┘
```

- **Desktop (≥ 1024px):** sidebar fixed on the left, expanded (248px) or collapsed to an icon rail (64px). Content scrolls independently.
- **Mobile (< 1024px):** sidebar hidden; a hamburger in the top bar opens it as an overlay drawer with a backdrop.
- **Routes outside the shell:** login, register, password reset, 404, print views. Detect them with route `meta` (e.g. `meta: { layout: 'blank' }`) or by keeping them as siblings of the shell's parent route.

The reference below is plain Vue + scoped CSS on the tokens from `design-tokens.md`. For Tailwind, translate the styles into utilities on the same markup; for component libraries, use the components listed in `stack-adapters.md` and keep the same behavior.

## Navigation config

Keep nav items in one place. Two options:

1. **From router meta** — when every nav destination is a route:
   ```ts
   { path: '/customers', component: Customers, meta: { nav: { label: 'Customers', icon: Users, section: 'Workspace', order: 2 } } }
   ```
   and build the list with `router.getRoutes().filter(r => r.meta.nav)`, sorted by `order`, grouped by `section`.
2. **A `navigation.ts` file** — when items include external links, actions or role-based visibility that doesn't map cleanly onto routes. Simpler to read; choose this when in doubt.

Either way, apply the same role/permission checks the old header used (`v-if="user.isAdmin"` etc.) — don't make hidden links visible.

Group items into 2–4 labelled sections when there are more than ~6 items (e.g. *Workspace*, *Reports*, *Settings*). Put settings, help and account-related items at the bottom.

**Icons.** Use the icon library already in the project. If there is none, propose `lucide-vue-next` in the plan (tree-shakable, consistent stroke). Every item needs an icon, because the collapsed rail shows only icons.

## `useSidebar` composable

```ts
// src/composables/useSidebar.ts
import { ref, watch } from 'vue'

const collapsed = ref(localStorage.getItem('sidebar-collapsed') === 'true')
const mobileOpen = ref(false)
watch(collapsed, (v) => localStorage.setItem('sidebar-collapsed', String(v)))

export function useSidebar() {
  return {
    collapsed,
    mobileOpen,
    toggleCollapsed: () => (collapsed.value = !collapsed.value),
    openMobile: () => (mobileOpen.value = true),
    closeMobile: () => (mobileOpen.value = false),
  }
}
```

(Nuxt: use `useCookie` instead of `localStorage` to avoid hydration mismatches.)

## `AppShell.vue`

```vue
<script setup lang="ts">
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import AppSidebar from './AppSidebar.vue'
import AppTopbar from './AppTopbar.vue'
import { useSidebar } from '@/composables/useSidebar'

const route = useRoute()
const { collapsed, mobileOpen, closeMobile } = useSidebar()
watch(() => route.fullPath, closeMobile) // close the drawer after navigating
</script>

<template>
  <div class="shell" :class="{ 'is-collapsed': collapsed }">
    <a class="skip-link" href="#main">Skip to content</a>
    <div v-if="mobileOpen" class="backdrop" aria-hidden="true" @click="closeMobile" />
    <AppSidebar class="shell-sidebar" :class="{ 'is-open': mobileOpen }" />
    <div class="shell-main">
      <AppTopbar />
      <main id="main" class="shell-content" tabindex="-1">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.shell { min-height: 100vh; background: rgb(var(--color-bg)); }
.shell-sidebar {
  position: fixed; inset: 0 auto 0 0; z-index: 40;
  width: var(--sidebar-width);
  transition: width var(--duration-fast) var(--ease), transform var(--duration-fast) var(--ease);
}
.shell-main { margin-left: var(--sidebar-width); transition: margin-left var(--duration-fast) var(--ease); }
.is-collapsed .shell-sidebar { width: var(--sidebar-width-collapsed); }
.is-collapsed .shell-main { margin-left: var(--sidebar-width-collapsed); }
.shell-content { padding: var(--space-8); max-width: var(--content-max-width); margin: 0 auto; }
.shell-content:focus { outline: none; }
.backdrop { position: fixed; inset: 0; z-index: 30; background: rgb(15 23 42 / 0.5); }
.skip-link { position: absolute; left: -9999px; }
.skip-link:focus { left: var(--space-4); top: var(--space-4); z-index: 50; }

@media (max-width: 1023px) {
  .shell-sidebar, .is-collapsed .shell-sidebar { width: var(--sidebar-width); transform: translateX(-100%); }
  .shell-sidebar.is-open { transform: none; box-shadow: var(--shadow-lg); }
  .shell-main, .is-collapsed .shell-main { margin-left: 0; }
  .shell-content { padding: var(--space-4); }
}
</style>
```

Mount it once for authenticated routes — either in `App.vue` (`<AppShell v-if="route.meta.layout !== 'blank'"><router-view /></AppShell><router-view v-else />`) or as the component of a parent route whose children are the app pages.

## `AppSidebar.vue`

```vue
<script setup lang="ts">
import { useSidebar } from '@/composables/useSidebar'
import { navSections } from '@/navigation'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-vue-next'

const { collapsed, toggleCollapsed, mobileOpen, closeMobile } = useSidebar()
</script>

<template>
  <aside class="sidebar" @keydown.esc="mobileOpen && closeMobile()">
    <div class="sidebar-brand">
      <img src="@/assets/logo.svg" alt="" class="logo" />
      <span v-show="!collapsed" class="brand-name">Acme</span>
    </div>

    <nav class="sidebar-nav" aria-label="Main">
      <div v-for="section in navSections" :key="section.label" class="nav-section">
        <p v-show="!collapsed" class="nav-section-label">{{ section.label }}</p>
        <RouterLink
          v-for="item in section.items"
          :key="item.to"
          :to="item.to"
          class="nav-item"
          :title="collapsed ? item.label : undefined"
        >
          <component :is="item.icon" class="nav-icon" aria-hidden="true" />
          <span v-show="!collapsed" class="nav-label">{{ item.label }}</span>
          <span v-if="item.badge && !collapsed" class="nav-badge">{{ item.badge }}</span>
        </RouterLink>
      </div>
    </nav>

    <div class="sidebar-footer">
      <!-- user menu (avatar + name + dropdown with profile/logout) and theme toggle go here -->
      <button
        type="button"
        class="nav-item collapse-toggle"
        :aria-expanded="!collapsed"
        :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        @click="toggleCollapsed"
      >
        <component :is="collapsed ? PanelLeftOpen : PanelLeftClose" class="nav-icon" aria-hidden="true" />
        <span v-show="!collapsed" class="nav-label">Collapse</span>
      </button>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  display: flex; flex-direction: column; height: 100%;
  background: rgb(var(--color-surface));
  border-right: 1px solid rgb(var(--color-border));
  overflow: hidden;
}
.sidebar-brand { display: flex; align-items: center; gap: var(--space-3); height: var(--topbar-height); padding: 0 var(--space-5); }
.logo { width: 24px; height: 24px; flex-shrink: 0; }
.brand-name { font-weight: 600; font-size: var(--text-base); white-space: nowrap; }
.sidebar-nav { flex: 1; overflow-y: auto; padding: var(--space-2) var(--space-3); }
.nav-section + .nav-section { margin-top: var(--space-5); }
.nav-section-label {
  margin: 0 0 var(--space-1); padding: 0 var(--space-3);
  font-size: var(--text-xs); font-weight: 500; letter-spacing: 0.04em; text-transform: uppercase;
  color: rgb(var(--color-fg-muted));
}
.nav-item {
  display: flex; align-items: center; gap: var(--space-3); width: 100%;
  height: 36px; padding: 0 var(--space-3); border: 0; border-radius: var(--radius-md);
  background: none; color: rgb(var(--color-fg-muted)); font: inherit; font-weight: 500;
  text-decoration: none; white-space: nowrap; cursor: pointer;
  transition: background-color var(--duration-fast), color var(--duration-fast);
}
.nav-item:hover { background: rgb(var(--color-surface-muted)); color: rgb(var(--color-fg)); }
.nav-item.router-link-active { background: rgb(var(--color-accent-subtle)); color: rgb(var(--color-accent)); }
.nav-icon { width: 18px; height: 18px; flex-shrink: 0; }
.nav-badge {
  margin-left: auto; padding: 0 var(--space-2); border-radius: var(--radius-full);
  background: rgb(var(--color-surface-muted)); font-size: var(--text-xs);
}
.sidebar-footer { padding: var(--space-3); border-top: 1px solid rgb(var(--color-border)); }
</style>
```

Notes:
- `router-link-active` matches parent paths too (`/customers/42` keeps *Customers* active), which is what a sidebar wants. For the root `/` item, use `exact-active-class` or the dashboard would always be highlighted.
- In the collapsed rail, `title` gives a native tooltip; if the UI library has a Tooltip component, use it instead.
- Nested groups: render a disclosure button (`aria-expanded`) that reveals child links, expanded by default when a child is active. In the collapsed rail, show children in a flyout menu or link the parent to its first child.
- Hide the collapse toggle on mobile (the drawer closes via the backdrop, Escape, or navigation).

## `AppTopbar.vue`

Contains, from left to right: the mobile hamburger (`aria-label="Open navigation"`, visible below 1024px only), the page title or breadcrumbs, then on the right search, notifications and any global actions that used to sit in the old header. 60px tall, surface background, bottom border, `position: sticky; top: 0`.

Get the title from `route.meta.title` (add it to routes if missing) or let each page's `PageHeader` own the title and keep the top bar for breadcrumbs and global tools — choose one and don't show the same title twice.

## User menu

Move the old header's user dropdown to the sidebar footer: avatar (initials fallback), name and email (hidden when collapsed), and a menu with profile, settings, theme and logout. Keep the existing logout handler — call the same function, don't rewrite it.

## Accessibility checklist

- `<aside>` + `<nav aria-label="Main">` landmarks; `<main id="main">` with a skip link.
- Active link exposes `aria-current="page"` (router-link does this automatically for exact matches).
- Every icon-only control has an `aria-label`; icons themselves are `aria-hidden`.
- Collapse toggle has `aria-expanded`; hamburger has `aria-expanded` and `aria-controls`.
- Mobile drawer: focus moves into it when opened, Escape closes it, focus returns to the hamburger on close. If the project has a Dialog/Drawer primitive (Headless UI, Radix Vue, the UI library), use it — it handles focus trapping.
