import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useTheme } from 'vuetify'

export const useThemeStore = defineStore('theme', () => {
  const vuetifyTheme = useTheme()
  const isDark = ref(vuetifyTheme.global.name.value === 'dark')

  const icon = computed(() => isDark.value ? 'mdi-weather-sunny' : 'mdi-weather-night')
  const label = computed(() => isDark.value ? 'Modo claro' : 'Modo oscuro')

  function toggle() {
    isDark.value = !isDark.value
    vuetifyTheme.global.name.value = isDark.value ? 'dark' : 'light'
    localStorage.setItem('theme', vuetifyTheme.global.name.value)
  }

  return { isDark, icon, label, toggle }
})
