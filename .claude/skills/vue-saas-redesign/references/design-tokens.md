# Design tokens

Tokens are the single place where the visual system is defined. Every color, spacing value, radius and shadow in the redesigned app should come from them — that's what makes spacing "consistent" and dark mode cheap.

If the stack has its own theme mechanism (Vuetify themes, PrimeVue presets, Naive UI overrides, Element Plus variables), express these values **through** it — see `stack-adapters.md`. The CSS below is the reference set and is used directly for plain CSS and Tailwind.

## Reference token set

Colors are stored as RGB channels so Tailwind's `<alpha-value>` and `rgb(var(--x) / 0.5)` both work. In plain CSS use `rgb(var(--color-surface))`.

```css
/* src/styles/tokens.css */
:root {
  /* Surfaces & text */
  --color-bg: 248 250 252;          /* app background (behind cards) */
  --color-surface: 255 255 255;     /* cards, sidebar, top bar */
  --color-surface-muted: 241 245 249; /* hover rows, table headers, inputs */
  --color-border: 226 232 240;
  --color-fg: 15 23 42;             /* primary text */
  --color-fg-muted: 100 116 139;    /* secondary text, icons */

  /* Accent (replace with the brand color if one exists) */
  --color-accent: 79 70 229;
  --color-accent-hover: 67 56 202;
  --color-accent-fg: 255 255 255;
  --color-accent-subtle: 238 242 255; /* active nav item background */

  /* Status */
  --color-success: 22 163 74;
  --color-warning: 217 119 6;
  --color-danger: 220 38 38;
  --color-info: 37 99 235;

  /* Spacing (4px scale) */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-5: 20px; --space-6: 24px; --space-8: 32px; --space-10: 40px;
  --space-12: 48px; --space-16: 64px;

  /* Radius */
  --radius-sm: 4px; --radius-md: 6px; --radius-lg: 10px; --radius-xl: 12px; --radius-full: 9999px;

  /* Shadows: soft, used sparingly */
  --shadow-sm: 0 1px 2px rgb(15 23 42 / 0.05);
  --shadow-md: 0 4px 12px rgb(15 23 42 / 0.08);
  --shadow-lg: 0 12px 32px rgb(15 23 42 / 0.12);

  /* Typography */
  --font-sans: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --text-xs: 12px; --text-sm: 14px; --text-base: 16px; --text-lg: 18px;
  --text-xl: 20px; --text-2xl: 24px; --text-3xl: 30px;
  --leading-tight: 1.25; --leading-normal: 1.5;

  /* Layout */
  --sidebar-width: 248px;
  --sidebar-width-collapsed: 64px;
  --topbar-height: 60px;
  --content-max-width: 1280px;

  /* Motion */
  --duration-fast: 150ms;
  --ease: cubic-bezier(0.2, 0, 0, 1);

  color-scheme: light;
}

:root.dark {
  --color-bg: 11 17 32;
  --color-surface: 17 24 39;
  --color-surface-muted: 30 41 59;
  --color-border: 39 51 71;
  --color-fg: 229 231 235;
  --color-fg-muted: 148 163 184;

  --color-accent: 129 140 248;
  --color-accent-hover: 165 180 252;
  --color-accent-fg: 15 23 42;
  --color-accent-subtle: 30 27 75;

  --color-success: 74 222 128;
  --color-warning: 251 191 36;
  --color-danger: 248 113 113;
  --color-info: 96 165 250;

  --shadow-sm: 0 1px 2px rgb(0 0 0 / 0.4);
  --shadow-md: 0 4px 12px rgb(0 0 0 / 0.45);
  --shadow-lg: 0 12px 32px rgb(0 0 0 / 0.5);

  color-scheme: dark;
}

@media (prefers-reduced-motion: reduce) {
  :root { --duration-fast: 0ms; }
}
```

Notes on the values:

- Dark mode is not inverted light mode. Surfaces are dark blue-grays (not pure black), the accent is lightened so it keeps contrast, and text is off-white. Check text on `--color-surface` and `--color-accent-fg` on `--color-accent` for 4.5:1 contrast in both themes.
- Only use "Inter" in `--font-sans` if the project already loads it or the user approves adding it; otherwise the system stack is fine.
- If the project has a brand color, derive accent, accent-hover (one step darker in light, lighter in dark) and accent-subtle (very light tint in light, very dark tint in dark) from it.

## Base layer

Plain-CSS projects usually need this; Tailwind's preflight and component libraries cover most of it.

```css
*, *::before, *::after { box-sizing: border-box; }
html, body { height: 100%; }
body {
  margin: 0;
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
  color: rgb(var(--color-fg));
  background: rgb(var(--color-bg));
  -webkit-font-smoothing: antialiased;
}
:focus-visible { outline: 2px solid rgb(var(--color-accent)); outline-offset: 2px; }
```

## Theme composable

Three states — `light`, `dark`, `system` — with `system` as the default, persisted in `localStorage`. Name it `useColorScheme` if the stack already exports a `useTheme` (Vuetify does). If VueUse is installed, `useColorMode` / `useDark` do the same job — use them instead.

```ts
// src/composables/useTheme.ts
import { ref, watchEffect } from 'vue'

type Mode = 'light' | 'dark' | 'system'
const STORAGE_KEY = 'theme'
const media = window.matchMedia('(prefers-color-scheme: dark)')
const mode = ref<Mode>((localStorage.getItem(STORAGE_KEY) as Mode) || 'system')
const systemDark = ref(media.matches)
media.addEventListener('change', (e) => (systemDark.value = e.matches))

watchEffect(() => {
  const dark = mode.value === 'dark' || (mode.value === 'system' && systemDark.value)
  document.documentElement.classList.toggle('dark', dark)
  localStorage.setItem(STORAGE_KEY, mode.value)
})

export function useTheme() {
  return { mode }
}
```

State lives at module level so every component shares it. Adapt to the project: plain JS if it has no TypeScript, and for Vuetify/Naive UI/Quasar call the library's own switch inside the `watchEffect`.

## Avoid the flash on load

Without this, a dark-mode user sees a white flash before Vue mounts. Add to `index.html` `<head>` (not needed in Nuxt with `@nuxtjs/color-mode`):

```html
<script>
  (function () {
    var m = localStorage.getItem('theme') || 'system';
    if (m === 'dark' || (m === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  })();
</script>
```

## Theme toggle UI

Put it in the sidebar footer or the top bar. A three-option control (Light / Dark / System) is clearer than an icon that cycles, but an icon button with an accessible label ("Switch to dark theme") is fine if space is tight.
