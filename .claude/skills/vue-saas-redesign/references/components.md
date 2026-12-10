# Page-level components

Once the shell is in place, the views themselves need to look like one product. The goal is consistency, not novelty: the same page header, the same button hierarchy, the same card and table treatment everywhere.

If a component library is present, harmonize by configuring it (Vuetify `defaults`, PrimeVue preset, Element/Naive overrides) and using its components consistently — don't wrap every library component in a custom one. Create custom components only for patterns the library lacks (usually `PageHeader` and `EmptyState`).

## Page anatomy

Every view follows the same vertical rhythm:

```
PageHeader        title · description · primary/secondary actions
  ↓ 24px
Toolbar (opt.)    filters · search · view switch
  ↓ 16px
Content           cards / table / form sections, 16–24px gaps
```

## PageHeader

```vue
<!-- src/components/PageHeader.vue -->
<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>

<template>
  <header class="page-header">
    <div>
      <h1 class="page-title">{{ title }}</h1>
      <p v-if="description" class="page-description">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="page-actions"><slot name="actions" /></div>
  </header>
</template>

<style scoped>
.page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4); margin-bottom: var(--space-6); flex-wrap: wrap; }
.page-title { margin: 0; font-size: var(--text-2xl); font-weight: 600; line-height: var(--leading-tight); }
.page-description { margin: var(--space-1) 0 0; color: rgb(var(--color-fg-muted)); }
.page-actions { display: flex; gap: var(--space-2); }
</style>
```

Replace each view's ad hoc `<h1>` / title block with it. Actions that were scattered (an "Add" button floating at the bottom, an export link in the corner) move into the `actions` slot.

## Buttons

Three levels, used consistently:

| Variant | Use | Look |
|---|---|---|
| Primary | the one main action of a view or dialog | accent background, accent-fg text |
| Secondary | other actions | surface background, border, fg text |
| Ghost | low-emphasis, toolbars, icon buttons | transparent, muted text, hover surface-muted |
| Danger | destructive confirmation only | danger background (or danger text on ghost) |

Height 36px (32px small), horizontal padding 14–16px, radius `--radius-md`, font-weight 500, no uppercase. At most one primary button per area. Icon + label buttons: 16px icon, 8px gap.

For plain CSS, a global `.btn` / `.btn-primary` / `.btn-secondary` / `.btn-ghost` set is fine — a component (`<AppButton variant>`) is better if the app already has a components folder with similar primitives.

## Cards

Surface background, 1px border, radius `--radius-lg`, padding 20–24px, no shadow (or `--shadow-sm`). Optional header row: title (16px semibold) + actions, separated from the body by 16px rather than a line.

**Stat cards** (dashboards): label (12–14px muted), value (24–30px semibold, `font-variant-numeric: tabular-nums`), optional delta with status color and an arrow. Lay them out with `grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))`.

## Tables

- Wrap in a card (or a bordered container) with `overflow-x: auto` so wide tables scroll on mobile instead of breaking the layout.
- Header row: surface-muted background, 12px uppercase or 13px medium muted text, left-aligned (numbers right-aligned).
- Rows: 44–52px tall, 1px bottom border, hover surface-muted; whole-row click only if the app already navigates on row click.
- Numbers: right-aligned, tabular-nums. Status: small pill badges with status color at low opacity background.
- Row actions: a ghost icon button with a menu at the end of the row rather than several text links.
- Empty and loading states inside the table container (see below).

## Forms

- Labels above fields (14px medium), 6px label→field gap, 16–20px between fields.
- Inputs 36–40px tall, border, radius `--radius-md`, surface background, focus ring in accent.
- Help text 12–13px muted below the field; errors replace help text in danger color, keep existing validation logic and messages.
- Group long forms into sections (card per section, or a two-column layout on desktop: section title + description on the left, fields on the right).
- Actions at the bottom, right-aligned: secondary (Cancel) then primary (Save).

## Empty states

Centered in the content area or the table container: a muted icon (32–40px), a one-line title, a short explanation, and the primary action if there is one ("Add your first customer"). Replace bare "No data" texts with this.

## Cleaning up ad hoc spacing

1. Grep the views for raw spacing: `margin`, `padding`, `gap` with px/rem values in `<style>` blocks, inline `style="margin…"`, `<br>` used for spacing, and arbitrary Tailwind values (`\[\d+px\]`).
2. Map each value to the nearest step of the scale (13px → 12px, 18px → 16 or 20, 30px → 32px). When two neighbouring values exist for the same purpose (card padding 20px here, 24px there), pick one and use it everywhere.
3. Prefer layout primitives over per-element margins: `gap` on flex/grid containers, or a `.stack` utility (`display: flex; flex-direction: column; gap: var(--space-6)`) for vertical sections.
4. Remove spacing that the new shell already provides (page padding, header margins) to avoid doubling it.
