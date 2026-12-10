import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'sidebar-collapsed'
const SMALL_SCREEN_QUERY = '(max-width: 1023px)'

const readCollapsed = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

const mediaQuery = window.matchMedia(SMALL_SCREEN_QUERY)

// Desktop preference (persisted) and small-screen overlay state (transient)
const isCollapsed = ref(readCollapsed())
const isSmallScreen = ref(mediaQuery.matches)
const isOverlayOpen = ref(false)

mediaQuery.addEventListener('change', (event) => {
  isSmallScreen.value = event.matches
})

// Leaving the small-screen layout must not leave a stale overlay behind
watch(isSmallScreen, () => {
  isOverlayOpen.value = false
})

// Small screens always show the icon rail; the overlay temporarily expands it
const isRail = computed(() => (isSmallScreen.value ? !isOverlayOpen.value : isCollapsed.value))
const showBackdrop = computed(() => isSmallScreen.value && isOverlayOpen.value)

export function useSidebar() {
  const toggleSidebar = () => {
    if (isSmallScreen.value) {
      isOverlayOpen.value = !isOverlayOpen.value
      return
    }
    isCollapsed.value = !isCollapsed.value
    try {
      localStorage.setItem(STORAGE_KEY, String(isCollapsed.value))
    } catch {
      // Storage unavailable: state still applies for this session
    }
  }

  const closeOverlay = () => {
    isOverlayOpen.value = false
  }

  return {
    isCollapsed,
    isSmallScreen,
    isOverlayOpen,
    isRail,
    showBackdrop,
    toggleSidebar,
    closeOverlay
  }
}
