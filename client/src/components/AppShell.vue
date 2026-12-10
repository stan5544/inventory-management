<template>
  <div class="shell" :class="{ rail: isSmallScreen || isCollapsed }">
    <AppSidebar
      @show-profile-details="$emit('show-profile-details')"
      @show-tasks="$emit('show-tasks')"
    />
    <div
      v-if="showBackdrop"
      class="backdrop"
      aria-hidden="true"
      @click="closeOverlay"
    ></div>

    <div class="shell-main">
      <header class="topbar">
        <button
          type="button"
          class="icon-button"
          :aria-label="isRail ? t('nav.expandSidebar') : t('nav.collapseSidebar')"
          :aria-expanded="!isRail"
          @click="toggleSidebar"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M9 4v16" />
          </svg>
        </button>
        <h1 class="topbar-title">{{ pageTitle }}</h1>
      </header>

      <slot name="filters"></slot>

      <main class="main-content">
        <slot></slot>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from '../composables/useI18n'
import { useSidebar } from '../composables/useSidebar'
import { navItems } from '../navigation'
import AppSidebar from './AppSidebar.vue'

defineEmits(['show-profile-details', 'show-tasks'])

const route = useRoute()
const { t } = useI18n()
const { isCollapsed, isSmallScreen, isOverlayOpen, isRail, showBackdrop, toggleSidebar, closeOverlay } = useSidebar()

const pageTitle = computed(() => {
  const item = navItems.find(entry => entry.path === route.path)
  return item ? t(item.labelKey) : ''
})

const onKeydown = (event) => {
  if (event.key === 'Escape' && isOverlayOpen.value) closeOverlay()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.shell {
  min-height: 100vh;
}

.shell-main {
  margin-left: var(--sidebar-width);
  min-width: 0;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  transition: margin-left 0.18s ease;
}

.shell.rail .shell-main {
  margin-left: var(--sidebar-width-collapsed);
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: var(--topbar-height);
  padding: 0 var(--space-6);
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.topbar-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text);
}

.icon-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: none;
  border: none;
  border-radius: var(--radius-md);
  color: var(--text-muted);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.icon-button:hover {
  background: var(--surface-2);
  color: var(--text);
}

.main-content {
  flex: 1;
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-8);
}

.backdrop {
  position: fixed;
  inset: 0;
  z-index: 150;
  background: rgba(0, 0, 0, 0.5);
}

@media (max-width: 767px) {
  .topbar {
    padding: 0 var(--space-4);
  }

  .main-content {
    padding: var(--space-4);
  }
}
</style>
