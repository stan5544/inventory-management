import { ref, computed } from 'vue'

const STORAGE_KEY = 'theme'

const readStoredTheme = () => {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

const preferredTheme = () => {
  const stored = readStoredTheme()
  if (stored === 'light' || stored === 'dark') return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const theme = ref(preferredTheme())

const applyTheme = (value) => {
  document.documentElement.setAttribute('data-theme', value)
}

applyTheme(theme.value)

export function useTheme() {
  const isDark = computed(() => theme.value === 'dark')

  const setTheme = (value) => {
    theme.value = value
    applyTheme(value)
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // Storage unavailable (private mode): theme still applies for this session
    }
  }

  const toggleTheme = () => setTheme(isDark.value ? 'light' : 'dark')

  return {
    theme,
    isDark,
    setTheme,
    toggleTheme
  }
}
